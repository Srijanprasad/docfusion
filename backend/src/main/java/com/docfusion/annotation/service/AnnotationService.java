package com.docfusion.annotation.service;

import com.docfusion.annotation.model.AnnotationDto;
import com.docfusion.exception.ResourceNotFoundException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class AnnotationService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(AnnotationService.class);

    private final Map<String, List<AnnotationDto>> annotationStore = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper;

    public List<AnnotationDto> getAnnotations(String documentId, Integer pageNumber) {
        List<AnnotationDto> annotations = annotationStore.getOrDefault(documentId, List.of());
        if (pageNumber != null) {
            return annotations.stream()
                    .filter(a -> a.pageNumber() == pageNumber && !a.hidden())
                    .collect(Collectors.toList());
        }
        return annotations.stream()
                .filter(a -> !a.hidden())
                .collect(Collectors.toList());
    }

    public AnnotationDto getAnnotation(String id) {
        UUID uuid = UUID.fromString(id);
        return annotationStore.values().stream()
                .flatMap(Collection::stream)
                .filter(a -> a.id().equals(uuid))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Annotation", "id", id));
    }

    @Transactional
    public AnnotationDto createAnnotation(AnnotationDto annotation) {
        String docId = annotation.documentId();
        annotationStore.compute(docId, (key, existingList) -> {
            List<AnnotationDto> list = existingList != null ? new ArrayList<>(existingList) : new ArrayList<>();
            AnnotationDto newAnnotation = AnnotationDto.builder()
                    .id(annotation.id() != null ? annotation.id() : UUID.randomUUID())
                    .documentId(annotation.documentId())
                    .userId(annotation.userId())
                    .annotationType(annotation.annotationType())
                    .pageNumber(annotation.pageNumber())
                    .xPosition(annotation.xPosition())
                    .yPosition(annotation.yPosition())
                    .width(annotation.width())
                    .height(annotation.height())
                    .rotation(annotation.rotation())
                    .color(annotation.color())
                    .opacity(annotation.opacity())
                    .lineWidth(annotation.lineWidth())
                    .fontSize(annotation.fontSize())
                    .fontFamily(annotation.fontFamily())
                    .content(annotation.content())
                    .richText(annotation.richText())
                    .sortOrder(list.size() + 1)
                    .status("ACTIVE")
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();
            list.add(newAnnotation);
            log.info("Created annotation: {} on page {} of document {}",
                    newAnnotation.id(), annotation.pageNumber(), annotation.documentId());
            return list;
        });

        return annotationStore.get(docId).stream()
                .filter(a -> a.annotationType().equals(annotation.annotationType())
                        && a.pageNumber() == annotation.pageNumber())
                .reduce((first, second) -> second)
                .orElse(null);
    }

    @Transactional
    public AnnotationDto updateAnnotation(String id, AnnotationDto update) {
        UUID uuid = UUID.fromString(id);
        String docId = update.documentId();

        annotationStore.computeIfPresent(docId, (key, list) -> {
            List<AnnotationDto> updated = new ArrayList<>();
            for (AnnotationDto a : list) {
                if (a.id().equals(uuid)) {
                    AnnotationDto modified = AnnotationDto.builder()
                            .id(a.id())
                            .documentId(a.documentId())
                            .userId(update.userId() != null ? update.userId() : a.userId())
                            .annotationType(update.annotationType() != null ? update.annotationType() : a.annotationType())
                            .pageNumber(update.pageNumber() != 0 ? update.pageNumber() : a.pageNumber())
                            .xPosition(update.xPosition() != 0 ? update.xPosition() : a.xPosition())
                            .yPosition(update.yPosition() != 0 ? update.yPosition() : a.yPosition())
                            .width(update.width() != 0 ? update.width() : a.width())
                            .height(update.height() != 0 ? update.height() : a.height())
                            .rotation(update.rotation())
                            .color(update.color() != null ? update.color() : a.color())
                            .opacity(update.opacity() != 0 ? update.opacity() : a.opacity())
                            .lineWidth(update.lineWidth() != 0 ? update.lineWidth() : a.lineWidth())
                            .fontSize(update.fontSize() != 0 ? update.fontSize() : a.fontSize())
                            .fontFamily(update.fontFamily() != null ? update.fontFamily() : a.fontFamily())
                            .content(update.content() != null ? update.content() : a.content())
                            .richText(update.richText() != null ? update.richText() : a.richText())
                            .sortOrder(a.sortOrder())
                            .hidden(update.hidden())
                            .locked(update.locked() ? update.locked() : a.locked())
                            .status(update.status() != null ? update.status() : a.status())
                            .createdAt(a.createdAt())
                            .updatedAt(Instant.now())
                            .build();
                    updated.add(modified);
                    log.info("Updated annotation: {}", uuid);
                } else {
                    updated.add(a);
                }
            }
            return updated;
        });

        return getAnnotation(id);
    }

    @Transactional
    public void deleteAnnotation(String id) {
        UUID uuid = UUID.fromString(id);
        annotationStore.forEach((docId, list) -> {
            List<AnnotationDto> filtered = list.stream()
                    .filter(a -> !a.id().equals(uuid))
                    .collect(Collectors.toList());
            if (filtered.size() != list.size()) {
                annotationStore.put(docId, filtered);
                log.info("Deleted annotation: {}", uuid);
            }
        });
    }

    @Transactional
    public void deleteAnnotationsForDocument(String documentId) {
        annotationStore.remove(documentId);
        log.info("Deleted all annotations for document: {}", documentId);
    }

    public long getAnnotationCount(String documentId) {
        return annotationStore.getOrDefault(documentId, List.of()).size();
    }

    public long getAnnotationCount(String documentId, int pageNumber) {
        return annotationStore.getOrDefault(documentId, List.of()).stream()
                .filter(a -> a.pageNumber() == pageNumber)
                .count();
    }
}
