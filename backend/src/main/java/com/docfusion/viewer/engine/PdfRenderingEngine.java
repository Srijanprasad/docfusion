package com.docfusion.viewer.engine;

import com.docfusion.exception.FileProcessingException;
import com.docfusion.viewer.render.PdfRenderer;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.RemovalCause;
import com.github.benmanes.caffeine.cache.RemovalListener;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.PriorityBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantReadWriteLock;

@Slf4j
@Service
public class PdfRenderingEngine {

    private static final int DEFAULT_MAX_CACHE_SIZE = 500;
    private static final int DEFAULT_THREAD_POOL_SIZE = 4;
    private static final float DEFAULT_SCALE = 1.0f;
    private static final boolean DEFAULT_PROGRESSIVE_ENABLED = true;
    private static final int DEFAULT_PRELOAD_COUNT = 2;
    private static final float THUMBNAIL_SCALE = 0.3f;
    private static final long THUMBNAIL_TTL_MINUTES = 60;
    private static final long CACHE_TTL_MINUTES = 30;
    private static final String THUMBNAIL_DIR = "thumbnails";

    private final PdfDocumentManager documentManager;
    private final PdfRenderer pdfRenderer;

    private final Cache<String, byte[]> pageImageCache;
    private final Cache<String, byte[]> thumbnailCache;
    private final Map<String, CompletableFuture<byte[]>> pendingRenders;
    private final ExecutorService renderExecutor;
    private final RenderConfig config;

    private final Map<String, String> thumbDiskPaths = new ConcurrentHashMap<>();

    public record RenderConfig(
            int maxCacheSize,
            int threadPoolSize,
            float defaultScale,
            boolean progressiveEnabled,
            int preloadCount
    ) {
        public static RenderConfig defaultConfig() {
            return new RenderConfig(DEFAULT_MAX_CACHE_SIZE, DEFAULT_THREAD_POOL_SIZE,
                    DEFAULT_SCALE, DEFAULT_PROGRESSIVE_ENABLED, DEFAULT_PRELOAD_COUNT);
        }
    }

    @Getter
    public enum RenderPriority implements Comparable<RenderPriority> {
        VISIBLE(0),
        ADJACENT(1),
        PREVIEW(2);

        private final int order;

        RenderPriority(int order) {
            this.order = order;
        }
    }

    @Getter
    public enum RenderQuality {
        DRAFT(0.5f),
        STANDARD(1.0f),
        HIGH(2.0f),
        PRINT(4.0f);

        private final float scaleFactor;

        RenderQuality(float scaleFactor) {
            this.scaleFactor = scaleFactor;
        }
    }

    public PdfRenderingEngine(PdfDocumentManager documentManager, PdfRenderer pdfRenderer) {
        this.documentManager = documentManager;
        this.pdfRenderer = pdfRenderer;
        this.config = RenderConfig.defaultConfig();
        this.pendingRenders = new ConcurrentHashMap<>();

        this.pageImageCache = Caffeine.newBuilder()
                .maximumSize(config.maxCacheSize())
                .expireAfterAccess(Duration.ofMinutes(CACHE_TTL_MINUTES))
                .removalListener((RemovalListener<String, byte[]>) (key, value, cause) -> {
                    if (cause != RemovalCause.REPLACED) {
                        log.trace("Page cache eviction: {} cause={}", key, cause);
                    }
                })
                .recordStats()
                .build();

        this.thumbnailCache = Caffeine.newBuilder()
                .maximumSize(config.maxCacheSize())
                .expireAfterWrite(Duration.ofMinutes(THUMBNAIL_TTL_MINUTES))
                .build();

        PriorityBlockingQueue<Runnable> priorityQueue = new PriorityBlockingQueue<>(
                1000, (r1, r2) -> {
                    int p1 = r1 instanceof PrioritizedRenderTask ? ((PrioritizedRenderTask) r1).getPriority().getOrder() : 0;
                    int p2 = r2 instanceof PrioritizedRenderTask ? ((PrioritizedRenderTask) r2).getPriority().getOrder() : 0;
                    return Integer.compare(p1, p2);
                });

        this.renderExecutor = new ThreadPoolExecutor(
                config.threadPoolSize(),
                config.threadPoolSize(),
                60L, TimeUnit.SECONDS,
                priorityQueue,
                new ThreadPoolExecutor.CallerRunsPolicy()
        );

        ensureThumbnailDirectory();
    }

    public CompletableFuture<byte[]> renderPage(String filePath, int pageNumber, RenderQuality quality, RenderPriority priority) {
        String cacheKey = buildCacheKey(filePath, pageNumber, quality);
        byte[] cached = pageImageCache.getIfPresent(cacheKey);
        if (cached != null) {
            log.trace("Cache hit for page {} quality {}: {}", pageNumber, quality, filePath);
            return CompletableFuture.completedFuture(cached);
        }

        CompletableFuture<byte[]> existing = pendingRenders.get(cacheKey);
        if (existing != null && !existing.isDone()) {
            return existing;
        }

        if (config.progressiveEnabled() && quality != RenderQuality.DRAFT) {
            String draftKey = buildCacheKey(filePath, pageNumber, RenderQuality.DRAFT);
            byte[] draftCached = pageImageCache.getIfPresent(draftKey);
            if (draftCached == null) {
                CompletableFuture<byte[]> draftFuture = submitRenderTask(
                        filePath, pageNumber, RenderQuality.DRAFT, RenderPriority.VISIBLE
                );
                draftFuture.thenAccept(bytes -> {
                    if (bytes != null && bytes.length > 0) {
                        pageImageCache.put(draftKey, bytes);
                    }
                });
            }
        }

        CompletableFuture<byte[]> future = submitRenderTask(filePath, pageNumber, quality, priority);
        pendingRenders.put(cacheKey, future);

        future.whenComplete((result, error) -> {
            pendingRenders.remove(cacheKey);
            if (error != null) {
                log.error("Render failed for page {} quality {}: {}", pageNumber, quality, error.getMessage());
            }
        });

        return future;
    }

    public CompletableFuture<byte[]> renderThumbnail(String filePath, int pageNumber) {
        String cacheKey = "thumb:" + filePath + ":" + pageNumber;

        byte[] cached = thumbnailCache.getIfPresent(cacheKey);
        if (cached != null) {
            return CompletableFuture.completedFuture(cached);
        }

        Optional<byte[]> diskCached = loadThumbnailFromDisk(filePath, pageNumber);
        if (diskCached.isPresent()) {
            byte[] bytes = diskCached.get();
            thumbnailCache.put(cacheKey, bytes);
            return CompletableFuture.completedFuture(bytes);
        }

        return CompletableFuture.supplyAsync(() -> {
            try {
                byte[] bytes = doRender(filePath, pageNumber, THUMBNAIL_SCALE);
                thumbnailCache.put(cacheKey, bytes);
                saveThumbnailToDisk(filePath, pageNumber, bytes);
                return bytes;
            } catch (Exception e) {
                log.warn("Thumbnail render failed for page {}: {}", pageNumber, e.getMessage());
                return new byte[0];
            }
        }, renderExecutor);
    }

    public void preloadPages(String filePath, int currentPage, int totalPages, int count) {
        int actualCount = Math.min(count, config.preloadCount() + 1);
        int start = Math.max(1, currentPage - 1);
        int end = Math.min(totalPages, currentPage + actualCount);

        for (int i = start; i <= end; i++) {
            if (i == currentPage) continue;
            String cacheKey = buildCacheKey(filePath, i, RenderQuality.STANDARD);
            if (pageImageCache.getIfPresent(cacheKey) == null) {
                renderPage(filePath, i, RenderQuality.STANDARD, RenderPriority.ADJACENT);
            }
        }
    }

    public void cancelPendingRenders(String filePath) {
        pendingRenders.entrySet().removeIf(entry -> {
            if (entry.getKey().startsWith(filePath)) {
                CompletableFuture<byte[]> future = entry.getValue();
                if (!future.isDone()) {
                    future.cancel(true);
                }
                return true;
            }
            return false;
        });
    }

    public void clearCache(String filePath) {
        pageImageCache.asMap().keySet().removeIf(key -> key.startsWith(filePath + ":"));
        thumbnailCache.asMap().keySet().removeIf(key -> key.startsWith("thumb:" + filePath));
        pendingRenders.entrySet().removeIf(entry -> {
            if (entry.getKey().startsWith(filePath)) {
                if (!entry.getValue().isDone()) {
                    entry.getValue().cancel(true);
                }
                return true;
            }
            return false;
        });
        clearThumbnailsOnDisk(filePath);
        log.info("Cache cleared for: {}", filePath);
    }

    public void clearAllCaches() {
        pageImageCache.invalidateAll();
        thumbnailCache.invalidateAll();
        pendingRenders.values().forEach(future -> {
            if (!future.isDone()) {
                future.cancel(true);
            }
        });
        pendingRenders.clear();
        clearAllThumbnailsOnDisk();
        log.info("All rendering caches cleared");
    }

    public void shutdown() {
        log.info("Shutting down rendering engine");
        renderExecutor.shutdown();
        try {
            if (!renderExecutor.awaitTermination(5, TimeUnit.SECONDS)) {
                renderExecutor.shutdownNow();
            }
        } catch (InterruptedException e) {
            renderExecutor.shutdownNow();
            Thread.currentThread().interrupt();
        }
        clearAllCaches();
    }

    public Cache<String, byte[]> getPageImageCache() {
        return pageImageCache;
    }

    public Cache<String, byte[]> getThumbnailCache() {
        return thumbnailCache;
    }

    private CompletableFuture<byte[]> submitRenderTask(String filePath, int pageNumber, RenderQuality quality, RenderPriority priority) {
        PrioritizedRenderTask task = new PrioritizedRenderTask(priority, () ->
                doRender(filePath, pageNumber, quality.scaleFactor())
        );

        return CompletableFuture.supplyAsync(() -> {
            try {
                byte[] bytes = task.call();
                if (bytes != null && bytes.length > 0) {
                    String cacheKey = buildCacheKey(filePath, pageNumber, quality);
                    pageImageCache.put(cacheKey, bytes);
                }
                return bytes;
            } catch (Exception e) {
                throw new FileProcessingException("Render failed for page " + pageNumber,
                        filePath, "RENDER_ERROR", e);
            }
        }, renderExecutor);
    }

    private byte[] doRender(String filePath, int pageNumber, float scale) {
        var document = documentManager.openDocument(filePath);
        var lock = documentManager.getLock(filePath);

        lock.readLock().lock();
        try {
            var renderer = new org.apache.pdfbox.rendering.PDFRenderer(document);
            BufferedImage image = renderer.renderImageWithDPI(
                    pageNumber - 1,
                    scale * 72,
                    org.apache.pdfbox.rendering.ImageType.RGB
            );

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "PNG", baos);
            return baos.toByteArray();
        } catch (IOException e) {
            throw new FileProcessingException("Failed to render page " + pageNumber,
                    filePath, "PAGE_RENDER_ERROR", e);
        } finally {
            lock.readLock().unlock();
        }
    }

    private String buildCacheKey(String filePath, int pageNumber, RenderQuality quality) {
        return filePath + ":" + pageNumber + ":" + quality.name();
    }

    private void ensureThumbnailDirectory() {
        try {
            Files.createDirectories(Paths.get(System.getProperty("java.io.tmpdir"), THUMBNAIL_DIR));
        } catch (IOException e) {
            log.warn("Could not create thumbnail directory: {}", e.getMessage());
        }
    }

    private Path getThumbnailPath(String filePath, int pageNumber) {
        String sanitized = filePath.replaceAll("[^a-zA-Z0-9._-]", "_");
        return Paths.get(System.getProperty("java.io.tmpdir"), THUMBNAIL_DIR,
                sanitized + "_page_" + pageNumber + ".jpg");
    }

    private Optional<byte[]> loadThumbnailFromDisk(String filePath, int pageNumber) {
        try {
            Path path = getThumbnailPath(filePath, pageNumber);
            if (Files.exists(path) && Files.size(path) > 0) {
                return Optional.of(Files.readAllBytes(path));
            }
        } catch (IOException e) {
            log.trace("Could not load thumbnail from disk: {}", e.getMessage());
        }
        return Optional.empty();
    }

    private void saveThumbnailToDisk(String filePath, int pageNumber, byte[] data) {
        try {
            Path path = getThumbnailPath(filePath, pageNumber);
            Files.write(path, data);
            thumbDiskPaths.put(filePath + ":" + pageNumber, path.toString());
        } catch (IOException e) {
            log.warn("Could not save thumbnail to disk: {}", e.getMessage());
        }
    }

    private void clearThumbnailsOnDisk(String filePath) {
        thumbDiskPaths.entrySet().removeIf(entry -> {
            if (entry.getKey().startsWith(filePath)) {
                try {
                    Files.deleteIfExists(Paths.get(entry.getValue()));
                } catch (IOException e) {
                    log.trace("Could not delete thumbnail: {}", e.getMessage());
                }
                return true;
            }
            return false;
        });
    }

    private void clearAllThumbnailsOnDisk() {
        Path dir = Paths.get(System.getProperty("java.io.tmpdir"), THUMBNAIL_DIR);
        try {
            if (Files.exists(dir)) {
                try (var files = Files.list(dir)) {
                    files.forEach(path -> {
                        try {
                            Files.deleteIfExists(path);
                        } catch (IOException e) {
                            log.trace("Could not delete thumbnail: {}", e.getMessage());
                        }
                    });
                }
            }
        } catch (IOException e) {
            log.warn("Could not clear thumbnail directory: {}", e.getMessage());
        }
        thumbDiskPaths.clear();
    }

    private static class PrioritizedRenderTask implements java.util.concurrent.Callable<byte[]> {
        private final RenderPriority priority;
        private final java.util.concurrent.Callable<byte[]> task;

        PrioritizedRenderTask(RenderPriority priority, java.util.concurrent.Callable<byte[]> task) {
            this.priority = priority;
            this.task = task;
        }

        RenderPriority getPriority() {
            return priority;
        }

        @Override
        public byte[] call() throws Exception {
            return task.call();
        }
    }
}
