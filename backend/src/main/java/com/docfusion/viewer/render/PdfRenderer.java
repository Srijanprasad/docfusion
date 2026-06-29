package com.docfusion.viewer.render;

import com.docfusion.exception.FileProcessingException;
import com.docfusion.viewer.engine.PdfDocumentManager;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.rendering.RenderDestination;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class PdfRenderer {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PdfRenderer.class);

    private final PdfDocumentManager documentManager;
    private final Map<String, BufferedImage> pageCache = new ConcurrentHashMap<>();
    private final Map<String, byte[]> thumbnailCache = new ConcurrentHashMap<>();

    private static final int MAX_CACHE_SIZE = 200;
    private static final float THUMBNAIL_SCALE = 0.3f;
    private static final float HIGH_QUALITY_SCALE = 2.0f;

    public record RenderRequest(
            String filePath,
            int pageNumber,
            float scale,
            int width,
            int height,
            ImageType imageType,
            boolean highQuality
    ) {
        public static RenderRequest standard(String filePath, int pageNumber) {
            return new RenderRequest(filePath, pageNumber, 1.0f, 0, 0, ImageType.RGB, false);
        }
    }

    public byte[] renderPage(String filePath, int pageNumber, float scale) {
        PDDocument document = documentManager.openDocument(filePath);
        ReentrantReadWriteLock lock = documentManager.getLock(filePath);

        String cacheKey = buildCacheKey(filePath, pageNumber, scale);
        byte[] cached = thumbnailCache.get(cacheKey);
        if (cached != null) return cached;

        lock.readLock().lock();
        try {
            PDFRenderer renderer = new PDFRenderer(document);
            BufferedImage image = renderer.renderImageWithDPI(
                    pageNumber - 1,
                    scale * 72,
                    ImageType.RGB);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "PNG", baos);
            byte[] bytes = baos.toByteArray();

            cacheResult(cacheKey, bytes);
            return bytes;
        } catch (IOException e) {
            throw new FileProcessingException("Failed to render page " + pageNumber,
                    filePath, "PAGE_RENDER_ERROR", e);
        } finally {
            lock.readLock().unlock();
        }
    }

    public byte[] renderPage(String filePath, int pageNumber) {
        return renderPage(filePath, pageNumber, 1.0f);
    }

    public String renderPageAsBase64(String filePath, int pageNumber, float scale) {
        byte[] imageData = renderPage(filePath, pageNumber, scale);
        return Base64.getEncoder().encodeToString(imageData);
    }

    public byte[] renderThumbnail(String filePath, int pageNumber) {
        String cacheKey = "thumb:" + filePath + ":" + pageNumber;
        byte[] cached = thumbnailCache.get(cacheKey);
        if (cached != null) return cached;

        PDDocument document = documentManager.openDocument(filePath);
        ReentrantReadWriteLock lock = documentManager.getLock(filePath);

        lock.readLock().lock();
        try {
            PDFRenderer renderer = new PDFRenderer(document);
            BufferedImage image = renderer.renderImageWithDPI(
                    pageNumber - 1,
                    72 * THUMBNAIL_SCALE,
                    ImageType.RGB);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "JPEG", baos);
            byte[] bytes = baos.toByteArray();

            thumbnailCache.put(cacheKey, bytes);
            return bytes;
        } catch (IOException e) {
            log.warn("Failed to render thumbnail for page {}: {}", pageNumber, e.getMessage());
            return new byte[0];
        } finally {
            lock.readLock().unlock();
        }
    }

    @Async
    public CompletableFuture<byte[]> renderPageAsync(String filePath, int pageNumber, float scale) {
        return CompletableFuture.completedFuture(renderPage(filePath, pageNumber, scale));
    }

    public void renderAllThumbnails(String filePath) {
        int pageCount = documentManager.getPageCount(filePath);
        for (int i = 1; i <= pageCount; i++) {
            renderThumbnail(filePath, i);
        }
        log.info("Generated {} thumbnails for: {}", pageCount, filePath);
    }

    public BufferedImage renderPageAsBufferedImage(String filePath, int pageNumber, float scale) {
        PDDocument document = documentManager.openDocument(filePath);
        ReentrantReadWriteLock lock = documentManager.getLock(filePath);
        lock.readLock().lock();
        try {
            PDFRenderer renderer = new PDFRenderer(document);
            return renderer.renderImage(pageNumber - 1, scale, ImageType.RGB);
        } catch (IOException e) {
            throw new FileProcessingException("Failed to render page", filePath,
                    "PAGE_RENDER_ERROR", e);
        } finally {
            lock.readLock().unlock();
        }
    }

    public Dimension getPageDimension(String filePath, int pageNumber) {
        PDDocument document = documentManager.openDocument(filePath);
        ReentrantReadWriteLock lock = documentManager.getLock(filePath);
        lock.readLock().lock();
        try {
            PDPage page = document.getPage(pageNumber - 1);
            var mediaBox = page.getMediaBox();
            float rotation = page.getRotation();
            float width = mediaBox.getWidth();
            float height = mediaBox.getHeight();
            if (rotation == 90 || rotation == 270) {
                float temp = width;
                width = height;
                height = temp;
            }
            return new Dimension(width, height);
        } finally {
            lock.readLock().unlock();
        }
    }

    public void clearCache(String filePath) {
        pageCache.entrySet().removeIf(entry -> entry.getKey().startsWith(filePath));
        thumbnailCache.entrySet().removeIf(entry -> entry.getKey().startsWith("thumb:" + filePath));
    }

    public void clearAllCaches() {
        pageCache.clear();
        thumbnailCache.clear();
        log.info("All render caches cleared");
    }

    private String buildCacheKey(String filePath, int pageNumber, float scale) {
        return filePath + ":" + pageNumber + ":" + scale;
    }

    private void cacheResult(String key, byte[] data) {
        if (thumbnailCache.size() >= MAX_CACHE_SIZE) {
            thumbnailCache.clear();
        }
        thumbnailCache.put(key, data);
    }

    public record Dimension(float width, float height) {}
}
