package com.docfusion.thumbnail.service;

import com.docfusion.viewer.engine.PdfDocumentManager;
import com.docfusion.viewer.render.PdfRenderer;
import lombok.RequiredArgsConstructor;
import net.coobird.thumbnailator.Thumbnails;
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
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class ThumbnailService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(ThumbnailService.class);

    private final PdfRenderer pdfRenderer;
    private final PdfDocumentManager documentManager;
    private final Map<String, byte[]> thumbnailCache = new ConcurrentHashMap<>();

    private static final int THUMBNAIL_WIDTH = 180;
    private static final int THUMBNAIL_HEIGHT = 240;
    private static final int MAX_CACHED_THUMBNAILS = 500;

    public byte[] generateThumbnail(String filePath, int pageNumber) {
        String cacheKey = buildKey(filePath, pageNumber);
        byte[] cached = thumbnailCache.get(cacheKey);
        if (cached != null) return cached;

        try {
            BufferedImage pageImage = pdfRenderer.renderPageAsBufferedImage(filePath, pageNumber, 0.3f);
            BufferedImage thumbnail = Thumbnails.of(pageImage)
                    .size(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT)
                    .keepAspectRatio(true)
                    .asBufferedImage();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(thumbnail, "JPEG", baos);
            byte[] bytes = baos.toByteArray();

            cacheThumbnail(cacheKey, bytes);
            return bytes;
        } catch (IOException e) {
            log.warn("Failed to generate thumbnail for page {}: {}", pageNumber, e.getMessage());
            return new byte[0];
        }
    }

    public String generateThumbnailAsBase64(String filePath, int pageNumber) {
        byte[] data = generateThumbnail(filePath, pageNumber);
        return Base64.getEncoder().encodeToString(data);
    }

    @Async
    public CompletableFuture<String> generateThumbnailAsync(String filePath, int pageNumber) {
        return CompletableFuture.completedFuture(generateThumbnailAsBase64(filePath, pageNumber));
    }

    public void generateAllThumbnails(String filePath) {
        int totalPages = documentManager.getPageCount(filePath);
        for (int i = 1; i <= totalPages; i++) {
            generateThumbnail(filePath, i);
        }
        log.info("Generated {} thumbnails for: {}", totalPages, filePath);
    }

    public void clearThumbnails(String filePath) {
        thumbnailCache.entrySet().removeIf(e -> e.getKey().startsWith(filePath));
    }

    public void clearCache() {
        thumbnailCache.clear();
    }

    private void cacheThumbnail(String key, byte[] data) {
        if (thumbnailCache.size() >= MAX_CACHED_THUMBNAILS) {
            thumbnailCache.clear();
        }
        thumbnailCache.put(key, data);
    }

    private String buildKey(String filePath, int pageNumber) {
        return filePath + "#" + pageNumber;
    }
}
