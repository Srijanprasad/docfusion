package com.docfusion.highlight.service;

import com.docfusion.entity.HighlightEntity;
import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.highlight.model.HighlightDto;
import com.docfusion.highlight.model.HighlightDto.QuadPoint;
import com.docfusion.repository.HighlightRepository;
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
public class HighlightService {

    private static final Logger log = LoggerFactory.getLogger(HighlightService.class);

    private final HighlightRepository highlightRepository;
    private final ObjectMapper objectMapper;

    public List<HighlightDto> getHighlights(String documentId, Integer pageNumber) {
        List<HighlightEntity> entities;
        if (pageNumber != null) {
            entities = highlightRepository.findByDocumentIdAndPageNumber(documentId, pageNumber);
        } else {
            entities = highlightRepository.findByDocumentId(documentId);
        }
        return entities.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public HighlightDto getHighlight(String id) {
        HighlightEntity entity = highlightRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Highlight", "id", id));
        return toDto(entity);
    }

    @Transactional
    public HighlightDto createHighlight(HighlightDto highlight) {
        HighlightEntity entity = toEntity(highlight);
        entity = highlightRepository.save(entity);
        log.debug("Created highlight on page {} of document {}", highlight.pageNumber(), highlight.documentId());
        return toDto(entity);
    }

    @Transactional
    public HighlightDto updateHighlight(String id, HighlightDto update) {
        HighlightEntity existing = highlightRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Highlight", "id", id));

        if (update.userId() != null) existing.setUserId(update.userId());
        if (update.pageNumber() != 0) existing.setPageNumber(update.pageNumber());
        if (update.color() != null) existing.setColor(update.color());
        if (update.opacity() != 0) existing.setOpacity(update.opacity());

        if (update.quadPoints() != null && !update.quadPoints().isEmpty()) {
            try {
                existing.setQuadPoints(objectMapper.writeValueAsString(update.quadPoints()));
            } catch (Exception e) {
                log.warn("Failed to serialize quadPoints", e);
            }
        }

        if (update.note() != null) existing.setNotes(update.note());
        if (update.noteContent() != null) existing.setContent(update.noteContent());

        existing = highlightRepository.save(existing);
        log.debug("Updated highlight: {}", id);
        return toDto(existing);
    }

    @Transactional
    public void deleteHighlight(String id) {
        HighlightEntity entity = highlightRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Highlight", "id", id));
        highlightRepository.delete(entity);
        log.debug("Deleted highlight: {}", id);
    }

    @Transactional
    public void deleteHighlightsForDocument(String documentId) {
        List<HighlightEntity> entities = highlightRepository.findByDocumentId(documentId);
        highlightRepository.deleteAll(entities);
        log.debug("Deleted all highlights for document: {}", documentId);
    }

    public long getHighlightCount(String documentId) {
        return highlightRepository.countByDocumentId(documentId);
    }

    @Transactional
    public List<HighlightDto> mergeHighlights(String documentId, List<String> highlightIds) {
        if (highlightIds == null || highlightIds.size() < 2) {
            throw new IllegalArgumentException("At least two highlight IDs are required to merge");
        }

        List<HighlightEntity> toMerge = highlightIds.stream()
                .map(id -> highlightRepository.findById(UUID.fromString(id))
                        .orElseThrow(() -> new ResourceNotFoundException("Highlight", "id", id)))
                .collect(Collectors.toList());

        HighlightEntity primary = toMerge.get(0);
        List<QuadPoint> allPoints = new ArrayList<>(parseQuadPoints(primary.getQuadPoints()));

        for (int i = 1; i < toMerge.size(); i++) {
            HighlightEntity other = toMerge.get(i);
            allPoints.addAll(parseQuadPoints(other.getQuadPoints()));
            highlightRepository.delete(other);
        }

        try {
            primary.setQuadPoints(objectMapper.writeValueAsString(allPoints));
        } catch (Exception e) {
            log.warn("Failed to serialize merged quadPoints", e);
        }

        primary = highlightRepository.save(primary);
        log.info("Merged {} highlights into {}", highlightIds.size(), primary.getId());

        return List.of(toDto(primary));
    }

    @Transactional
    public HighlightDto splitHighlight(String highlightId, int splitPosition) {
        HighlightEntity source = highlightRepository.findById(UUID.fromString(highlightId))
                .orElseThrow(() -> new ResourceNotFoundException("Highlight", "id", highlightId));

        List<QuadPoint> points = parseQuadPoints(source.getQuadPoints());
        if (splitPosition >= points.size()) {
            throw new IllegalArgumentException("Split position exceeds number of quad points");
        }

        List<QuadPoint> firstPart = points.subList(0, splitPosition);
        List<QuadPoint> secondPart = points.subList(splitPosition, points.size());

        try {
            source.setQuadPoints(objectMapper.writeValueAsString(firstPart));
        } catch (Exception e) {
            log.warn("Failed to serialize split quadPoints", e);
        }
        highlightRepository.save(source);

        HighlightEntity split = new HighlightEntity();
        split.setDocumentId(source.getDocumentId());
        split.setPageNumber(source.getPageNumber());
        split.setUserId(source.getUserId());
        split.setColor(source.getColor());
        split.setOpacity(source.getOpacity());
        try {
            split.setQuadPoints(objectMapper.writeValueAsString(secondPart));
        } catch (Exception e) {
            log.warn("Failed to serialize split quadPoints", e);
        }
        split.setContent(source.getContent());
        split.setNotes(source.getNotes());
        split = highlightRepository.save(split);

        log.info("Split highlight {} at position {}", highlightId, splitPosition);
        return toDto(split);
    }

    @Transactional
    public HighlightDto addNoteToHighlight(String highlightId, String note) {
        HighlightEntity entity = highlightRepository.findById(UUID.fromString(highlightId))
                .orElseThrow(() -> new ResourceNotFoundException("Highlight", "id", highlightId));

        String existingNotes = entity.getNotes();
        String updatedNotes = (existingNotes != null ? existingNotes + "\n" : "") +
                "[" + Instant.now().toString() + "] " + note;
        entity.setNotes(updatedNotes);
        entity = highlightRepository.save(entity);
        log.debug("Added note to highlight: {}", highlightId);
        return toDto(entity);
    }

    public Map<String, Long> getHighlightCountByColor(String documentId, String color) {
        List<HighlightEntity> entities;
        if (color != null && !color.isEmpty()) {
            entities = highlightRepository.findByDocumentId(documentId).stream()
                    .filter(h -> color.equalsIgnoreCase(h.getColor()))
                    .collect(Collectors.toList());
        } else {
            entities = highlightRepository.findByDocumentId(documentId);
        }

        return entities.stream()
                .collect(Collectors.groupingBy(
                        h -> h.getColor() != null ? h.getColor() : "#FFEB3B",
                        Collectors.counting()));
    }

    private List<QuadPoint> parseQuadPoints(String quadPointsJson) {
        if (quadPointsJson == null || quadPointsJson.isEmpty()) return List.of();
        try {
            return objectMapper.readValue(quadPointsJson, new TypeReference<>() {});
        } catch (Exception e) {
            log.warn("Failed to parse quadPoints", e);
            return List.of();
        }
    }

    private HighlightDto toDto(HighlightEntity entity) {
        List<QuadPoint> points = parseQuadPoints(entity.getQuadPoints());

        return HighlightDto.builder()
                .id(entity.getId())
                .documentId(entity.getDocumentId())
                .userId(entity.getUserId())
                .pageNumber(entity.getPageNumber() != null ? entity.getPageNumber() : 0)
                .color(entity.getColor() != null ? entity.getColor() : "#FFEB3B")
                .opacity(entity.getOpacity() != null ? entity.getOpacity() : 0.4)
                .type("HIGHLIGHT")
                .quadPoints(points)
                .note(entity.getNotes())
                .noteContent(entity.getContent())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    private HighlightEntity toEntity(HighlightDto dto) {
        HighlightEntity entity = new HighlightEntity();
        entity.setDocumentId(dto.documentId());
        entity.setUserId(dto.userId());
        entity.setPageNumber(dto.pageNumber());
        entity.setColor(dto.color() != null ? dto.color() : "#FFEB3B");
        entity.setOpacity(dto.opacity() != 0 ? dto.opacity() : 0.4);

        if (dto.quadPoints() != null && !dto.quadPoints().isEmpty()) {
            try {
                entity.setQuadPoints(objectMapper.writeValueAsString(dto.quadPoints()));
            } catch (Exception e) {
                log.warn("Failed to serialize quadPoints", e);
            }
        }

        entity.setNotes(dto.note());
        entity.setContent(dto.noteContent());
        return entity;
    }
}
