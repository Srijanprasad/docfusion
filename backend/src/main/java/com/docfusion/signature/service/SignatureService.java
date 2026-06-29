package com.docfusion.signature.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class SignatureService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(SignatureService.class);

    private final Map<String, SignatureData> signatureStore = new ConcurrentHashMap<>();

    public record SignatureData(
            String id,
            String userId,
            String name,
            String type,
            String imageData,
            long createdAt
    ) {}

    public SignatureData saveSignature(String userId, String name, String type, String imageData) {
        String id = UUID.randomUUID().toString();
        SignatureData sig = new SignatureData(id, userId, name, type, imageData, System.currentTimeMillis());
        signatureStore.put(id, sig);
        log.info("Signature saved: {} for user {}", name, userId);
        return sig;
    }

    public SignatureData getSignature(String id) {
        return signatureStore.get(id);
    }

    public java.util.List<SignatureData> getUserSignatures(String userId) {
        return signatureStore.values().stream()
                .filter(s -> s.userId().equals(userId))
                .toList();
    }

    public void deleteSignature(String id) {
        signatureStore.remove(id);
    }

    public String generateTypedSignature(String name) {
        BufferedImage image = new BufferedImage(400, 120, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g2d = image.createGraphics();
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g2d.setFont(new Font("Brush Script MT", Font.PLAIN, 48));
        g2d.setColor(Color.BLACK);
        FontMetrics fm = g2d.getFontMetrics();
        int x = (image.getWidth() - fm.stringWidth(name)) / 2;
        int y = (image.getHeight() - fm.getHeight()) / 2 + fm.getAscent();
        g2d.drawString(name, x, y);
        g2d.dispose();

        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "PNG", baos);
            return Base64.getEncoder().encodeToString(baos.toByteArray());
        } catch (IOException e) {
            log.error("Failed to generate typed signature", e);
            return "";
        }
    }
}
