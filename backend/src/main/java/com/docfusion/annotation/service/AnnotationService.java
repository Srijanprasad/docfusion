package com.docfusion.annotation.service;

import com.docfusion.annotation.model.AnnotationDto;
import com.docfusion.entity.Annotation;
import com.docfusion.exception.ResourceNotFoundException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class AnnotationService {

    private static final Logger log = LoggerFactory.getLogger(AnnotationService.class);

    private final com.docfusion.repository.AnnotationRepository annotationRepository;
    private final ObjectMapper objectMapper;

    public List<AnnotationDto> getAnnotations(String documentId, Integer pageNumber) {
        List<Annotation> entities;
        if (pageNumber != null) {
            entities = annotationRepository.findByDocumentIdAndPageNumberAndHiddenFalse(documentId, pageNumber);
        } else {
            entities = annotationRepository.findByDocumentIdAndHiddenFalse(documentId);
        }
        return entities.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public AnnotationDto getAnnotation(String id) {
        Annotation entity = annotationRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));
        return toDto(entity);
    }

    @Transactional
    public AnnotationDto createAnnotation(AnnotationDto annotation) {
        Annotation entity = toEntity(annotation);
        entity.setSortOrder((int) annotationRepository.countByDocumentId(annotation.documentId()) + 1);
        entity.setStatus("ACTIVE");
        entity = annotationRepository.save(entity);
        log.info("Created annotation: {} on page {} of document {}",
                entity.getId(), annotation.pageNumber(), annotation.documentId());
        return toDto(entity);
    }

    @Transactional
    public AnnotationDto updateAnnotation(String id, AnnotationDto update) {
        Annotation existing = annotationRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));

        if (update.userId() != null) existing.setUserId(update.userId());
        if (update.annotationType() != null) existing.setAnnotationType(update.annotationType());
        if (update.pageNumber() != 0) existing.setPageNumber(update.pageNumber());
        if (update.xPosition() != 0) existing.setXPosition(update.xPosition());
        if (update.yPosition() != 0) existing.setYPosition(update.yPosition());
        if (update.width() != 0) existing.setWidth(update.width());
        if (update.height() != 0) existing.setHeight(update.height());
        existing.setRotation(update.rotation());
        if (update.color() != null) existing.setColor(update.color());
        if (update.opacity() != 0) existing.setOpacity(update.opacity());
        if (update.lineWidth() != 0) existing.setLineWidth(update.lineWidth());
        if (update.fontSize() != 0) existing.setFontSize(update.fontSize());
        if (update.fontFamily() != null) existing.setFontFamily(update.fontFamily());
        if (update.content() != null) existing.setContent(update.content());
        if (update.richText() != null) existing.setRichText(update.richText());
        if (update.pageSnapshotPath() != null) existing.setPageSnapshotPath(update.pageSnapshotPath());
        existing.setHidden(update.hidden());
        existing.setSortOrder(update.sortOrder());

        existing = annotationRepository.save(existing);
        log.info("Updated annotation: {}", id);
        return toDto(existing);
    }

    @Transactional
    public void deleteAnnotation(String id) {
        Annotation entity = annotationRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));
        annotationRepository.delete(entity);
        log.info("Deleted annotation: {}", id);
    }

    @Transactional
    public void deleteAnnotationsForDocument(String documentId) {
        annotationRepository.deleteByDocumentId(documentId);
        log.info("Deleted all annotations for document: {}", documentId);
    }

    public long getAnnotationCount(String documentId) {
        return annotationRepository.countByDocumentId(documentId);
    }

    public long getAnnotationCount(String documentId, int pageNumber) {
        return annotationRepository.countByDocumentIdAndPageNumber(documentId, pageNumber);
    }

    @Transactional
    public AnnotationDto duplicateAnnotation(String id) {
        Annotation source = annotationRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));

        Annotation copy = new Annotation();
        copy.setUserId(source.getUserId());
        copy.setDocumentId(source.getDocumentId());
        copy.setAnnotationType(source.getAnnotationType());
        copy.setPageNumber(source.getPageNumber());
        copy.setXPosition(source.getXPosition() != null ? source.getXPosition() + 20 : 20);
        copy.setYPosition(source.getYPosition() != null ? source.getYPosition() + 20 : 20);
        copy.setWidth(source.getWidth());
        copy.setHeight(source.getHeight());
        copy.setRotation(source.getRotation() != null ? source.getRotation() : 0);
        copy.setColor(source.getColor());
        copy.setOpacity(source.getOpacity());
        copy.setLineWidth(source.getLineWidth());
        copy.setFontSize(source.getFontSize());
        copy.setFontFamily(source.getFontFamily());
        copy.setContent(source.getContent());
        copy.setRichText(source.getRichText());
        copy.setPageSnapshotPath(source.getPageSnapshotPath());
        copy.setSortOrder((int) annotationRepository.countByDocumentId(source.getDocumentId()) + 1);
        copy.setHidden(false);
        copy.setStatus("ACTIVE");

        copy = annotationRepository.save(copy);
        log.info("Duplicated annotation: {} from {}", copy.getId(), id);
        return toDto(copy);
    }

    @Transactional
    public AnnotationDto lockAnnotation(String id) {
        Annotation entity = annotationRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));
        entity.setHidden(true);
        entity = annotationRepository.save(entity);
        log.info("Locked annotation: {}", id);
        return toDto(entity);
    }

    @Transactional
    public AnnotationDto unlockAnnotation(String id) {
        Annotation entity = annotationRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));
        entity.setHidden(false);
        entity = annotationRepository.save(entity);
        log.info("Unlocked annotation: {}", id);
        return toDto(entity);
    }

    @Transactional
    public void batchDeleteAnnotations(String documentId, int pageNumber) {
        List<Annotation> pageAnnotations = annotationRepository
                .findByDocumentIdAndPageNumber(documentId, pageNumber);
        annotationRepository.deleteAll(pageAnnotations);
        log.info("Batch deleted {} annotations on page {} of document {}",
                pageAnnotations.size(), pageNumber, documentId);
    }

    public AnnotationDto setAnnotationStatus(String id, String status) {
        Annotation entity = annotationRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));
        entity.setStatus(status);
        entity = annotationRepository.save(entity);
        log.info("Set status '{}' on annotation: {}", status, id);
        return toDto(entity);
    }

    public List<AnnotationDto> getAnnotationsByStatus(String documentId, String status) {
        return annotationRepository.findByDocumentIdAndStatus(documentId, status).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private AnnotationDto toDto(Annotation entity) {
        Map<String, Object> customProps = Map.of();
        try {
            if (entity.getRichText() != null) {
                customProps = objectMapper.readValue("{}", new TypeReference<>() {});
            }
        } catch (Exception e) {
            customProps = Map.of();
        }

        return AnnotationDto.builder()
                .id(entity.getId())
                .documentId(entity.getDocumentId())
                .userId(entity.getUserId())
                .annotationType(entity.getAnnotationType())
                .pageNumber(entity.getPageNumber() != null ? entity.getPageNumber() : 0)
                .xPosition(entity.getXPosition() != null ? entity.getXPosition() : 0)
                .yPosition(entity.getYPosition() != null ? entity.getYPosition() : 0)
                .width(entity.getWidth() != null ? entity.getWidth() : 0)
                .height(entity.getHeight() != null ? entity.getHeight() : 0)
                .rotation(entity.getRotation() != null ? entity.getRotation() : 0)
                .color(entity.getColor() != null ? entity.getColor() : "#FFEB3B")
                .opacity(entity.getOpacity() != null ? entity.getOpacity() : 1.0)
                .lineWidth(entity.getLineWidth() != null ? entity.getLineWidth() : 1.0)
                .fontSize(entity.getFontSize() != null ? entity.getFontSize() : 12.0)
                .fontFamily(entity.getFontFamily() != null ? entity.getFontFamily() : "Inter")
                .content(entity.getContent())
                .richText(entity.getRichText())
                .pageSnapshotPath(entity.getPageSnapshotPath())
                .sortOrder(entity.getSortOrder() != null ? entity.getSortOrder() : 0)
                .hidden(entity.isHidden())
                .locked(entity.isLocked())
                .status(entity.getStatus() != null ? entity.getStatus() : "ACTIVE")
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .customProperties(customProps)
                .build();
    }

    private Annotation toEntity(AnnotationDto dto) {
        Annotation entity = new Annotation();
        if (dto.id() != null) entity.setId(dto.id());
        entity.setDocumentId(dto.documentId());
        entity.setUserId(dto.userId());
        entity.setAnnotationType(dto.annotationType());
        entity.setPageNumber(dto.pageNumber());
        entity.setXPosition(dto.xPosition() != 0 ? dto.xPosition() : null);
        entity.setYPosition(dto.yPosition() != 0 ? dto.yPosition() : null);
        entity.setWidth(dto.width() != 0 ? dto.width() : null);
        entity.setHeight(dto.height() != 0 ? dto.height() : null);
        entity.setRotation(dto.rotation());
        entity.setColor(dto.color() != null ? dto.color() : "#FFEB3B");
        entity.setOpacity(dto.opacity() != 0 ? dto.opacity() : 1.0);
        entity.setLineWidth(dto.lineWidth() != 0 ? dto.lineWidth() : 1.0);
        entity.setFontSize(dto.fontSize() != 0 ? dto.fontSize() : 12.0);
        entity.setFontFamily(dto.fontFamily() != null ? dto.fontFamily() : "Inter");
        entity.setContent(dto.content());
        entity.setRichText(dto.richText());
        entity.setPageSnapshotPath(dto.pageSnapshotPath());
        entity.setSortOrder(dto.sortOrder());
        entity.setHidden(dto.hidden());
        entity.setLocked(dto.locked());
        entity.setStatus(dto.status() != null ? dto.status() : "ACTIVE");
        return entity;
    }
}
