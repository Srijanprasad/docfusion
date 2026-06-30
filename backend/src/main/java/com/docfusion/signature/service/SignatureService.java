package com.docfusion.signature.service;

import com.docfusion.entity.SignatureEntity;
import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.repository.SignatureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class SignatureService {

    private static final Logger log = LoggerFactory.getLogger(SignatureService.class);

    private final SignatureRepository signatureRepository;

    @Transactional
    public SignatureEntity drawSignature(String userId, String label, String svgPathData) {
        SignatureEntity entity = new SignatureEntity();
        entity.setUserId(userId);
        entity.setLabel(label != null ? label : "Drawn Signature");
        entity.setSignatureData(svgPathData);
        entity.setType("DRAWN");
        entity = signatureRepository.save(entity);
        log.info("Drawn signature saved for user {}", userId);
        return entity;
    }

    @Transactional
    public SignatureEntity uploadSignature(String userId, String label, String imageDataBase64) {
        SignatureEntity entity = new SignatureEntity();
        entity.setUserId(userId);
        entity.setLabel(label != null ? label : "Uploaded Signature");
        entity.setSignatureData(imageDataBase64);
        entity.setType("UPLOADED");
        entity = signatureRepository.save(entity);
        log.info("Uploaded signature saved for user {}", userId);
        return entity;
    }

    @Transactional
    public SignatureEntity typeSignature(String userId, String label, String nameText) {
        String imageData = generateTypedSignatureImage(nameText);

        SignatureEntity entity = new SignatureEntity();
        entity.setUserId(userId);
        entity.setLabel(label != null ? label : "Typed Signature");
        entity.setSignatureData(imageData);
        entity.setType("TYPED");
        entity = signatureRepository.save(entity);
        log.info("Typed signature saved for user {}", userId);
        return entity;
    }

    @Transactional
    public SignatureEntity reuseSignature(String signatureId, String documentId, int pageNumber,
                                           double x, double y, double width, double height) {
        SignatureEntity source = signatureRepository.findById(UUID.fromString(signatureId))
                .orElseThrow(() -> new ResourceNotFoundException("Signature", "id", signatureId));

        SignatureEntity placed = new SignatureEntity();
        placed.setUserId(source.getUserId());
        placed.setLabel(source.getLabel());
        placed.setSignatureData(source.getSignatureData());
        placed.setType(source.getType());
        placed.setDocumentId(documentId);
        placed.setPageNumber(pageNumber);
        placed.setXPosition(x);
        placed.setYPosition(y);
        placed.setWidth(width);
        placed.setHeight(height);
        placed.setRotation(source.getRotation());
        placed.setOpacity(source.getOpacity());

        placed = signatureRepository.save(placed);
        log.info("Reused signature {} on document {} page {}", signatureId, documentId, pageNumber);
        return placed;
    }

    @Transactional
    public SignatureEntity updateSignatureAppearance(String id, Double rotation, Double opacity,
                                                      Double width, Double height) {
        SignatureEntity entity = signatureRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Signature", "id", id));
        if (rotation != null) entity.setRotation(rotation);
        if (opacity != null) entity.setOpacity(opacity);
        if (width != null) entity.setWidth(width);
        if (height != null) entity.setHeight(height);
        entity = signatureRepository.save(entity);
        log.info("Updated appearance for signature: {}", id);
        return entity;
    }

    public SignatureEntity getSignature(String id) {
        return signatureRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Signature", "id", id));
    }

    public List<SignatureEntity> getSavedSignatures(String userId) {
        return signatureRepository.findByUserId(userId).stream()
                .filter(s -> s.getDocumentId() == null)
                .collect(Collectors.toList());
    }

    public List<SignatureEntity> getUserSignatures(String userId) {
        return signatureRepository.findByUserId(userId);
    }

    @Transactional
    public void deleteSignature(String id) {
        SignatureEntity entity = signatureRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Signature", "id", id));
        signatureRepository.delete(entity);
        log.info("Deleted signature: {}", id);
    }

    public String generateTypedSignatureImage(String name) {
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
            log.error("Failed to generate typed signature image", e);
            return "";
        }
    }
}
