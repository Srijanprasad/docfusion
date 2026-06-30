package com.docfusion.drawing.service;

import com.docfusion.drawing.model.DrawingDto;
import com.docfusion.drawing.model.DrawingDto.Point;
import com.docfusion.entity.DrawingEntity;
import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.repository.DrawingRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class DrawingService {

    private static final Logger log = LoggerFactory.getLogger(DrawingService.class);

    private static final Set<String> VALID_TOOL_TYPES = Set.of(
            "PENCIL", "BRUSH", "MARKER", "PEN", "CALLIGRAPHY_PEN",
            "ARROW", "STRAIGHT_LINE", "RECTANGLE", "CIRCLE", "ELLIPSE",
            "POLYGON", "BEZIER_CURVE", "FREEHAND", "ERASER"
    );

    private final DrawingRepository drawingRepository;
    private final ObjectMapper objectMapper;

    public List<DrawingDto> getDrawings(String documentId, Integer pageNumber) {
        List<DrawingEntity> entities;
        if (pageNumber != null) {
            entities = drawingRepository.findByDocumentIdAndPageNumberOrderBySortOrder(documentId, pageNumber);
        } else {
            entities = drawingRepository.findByDocumentIdOrderByPageNumberAscSortOrderAsc(documentId);
        }
        return entities.stream()
                .filter(d -> !Boolean.TRUE.equals(d.getHidden()))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<DrawingDto> getDrawingsByPage(String documentId, int pageNumber) {
        return drawingRepository.findByDocumentIdAndPageNumberOrderBySortOrder(documentId, pageNumber)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DrawingDto getDrawing(String id) {
        DrawingEntity entity = drawingRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Drawing", "id", id));
        return toDto(entity);
    }

    @Transactional
    public DrawingDto createDrawing(DrawingDto drawing) {
        if (!VALID_TOOL_TYPES.contains(drawing.toolType().toUpperCase())) {
            throw new IllegalArgumentException("Invalid drawing tool type: " + drawing.toolType());
        }
        DrawingEntity entity = toEntity(drawing);
        if (entity.getSortOrder() == null) {
            long count = drawingRepository.countByDocumentIdAndPageNumber(
                    drawing.documentId(), drawing.pageNumber());
            entity.setSortOrder((int) count + 1);
        }
        entity = drawingRepository.save(entity);
        log.debug("Created drawing on page {} of document {}",
                drawing.pageNumber(), drawing.documentId());
        return toDto(entity);
    }

    @Transactional
    public DrawingDto updateDrawing(String id, DrawingDto update) {
        DrawingEntity existing = drawingRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Drawing", "id", id));

        if (update.strokeData() != null && !update.strokeData().isEmpty()) {
            try {
                existing.setStrokeData(objectMapper.writeValueAsString(update.strokeData()));
            } catch (Exception e) {
                log.warn("Failed to serialize strokeData", e);
            }
        }
        if (update.strokeType() != null) existing.setStrokeType(update.strokeType());
        if (update.color() != null) existing.setColor(update.color());
        if (update.opacity() != 0) existing.setOpacity(update.opacity());
        if (update.lineWidth() != 0) existing.setLineWidth(update.lineWidth());
        if (update.toolType() != null) existing.setToolType(update.toolType());
        if (update.layerName() != null) existing.setLayerName(update.layerName());
        existing.setHidden(update.hidden());
        existing.setLocked(update.locked());

        existing = drawingRepository.save(existing);
        log.debug("Updated drawing: {}", id);
        return toDto(existing);
    }

    @Transactional
    public void deleteDrawing(String id) {
        DrawingEntity entity = drawingRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Drawing", "id", id));
        drawingRepository.delete(entity);
        log.debug("Deleted drawing: {}", id);
    }

    @Transactional
    public void deleteDrawingsByDocument(String documentId) {
        drawingRepository.deleteByDocumentId(documentId);
        log.debug("Deleted all drawings for document: {}", documentId);
    }

    @Transactional
    public void clearPage(String documentId, int pageNumber) {
        List<DrawingEntity> pageDrawings = drawingRepository
                .findByDocumentIdAndPageNumberOrderBySortOrder(documentId, pageNumber);
        drawingRepository.deleteAll(pageDrawings);
        log.debug("Cleared {} drawings on page {} of document {}",
                pageDrawings.size(), pageNumber, documentId);
    }

    public List<String> getLayers(String documentId, int pageNumber) {
        return drawingRepository.findByDocumentIdAndPageNumberOrderBySortOrder(documentId, pageNumber)
                .stream()
                .map(d -> d.getLayerName() != null ? d.getLayerName() : "Default")
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    @Transactional
    public List<DrawingDto> mergeLayer(String documentId, int pageNumber, String sourceLayer, String targetLayer) {
        List<DrawingEntity> sourceDrawings = drawingRepository
                .findByDocumentIdAndPageNumberOrderBySortOrder(documentId, pageNumber)
                .stream()
                .filter(d -> sourceLayer.equals(d.getLayerName()))
                .collect(Collectors.toList());

        for (DrawingEntity drawing : sourceDrawings) {
            drawing.setLayerName(targetLayer);
            drawingRepository.save(drawing);
        }

        log.info("Merged layer '{}' into '{}' on page {} of document {}",
                sourceLayer, targetLayer, pageNumber, documentId);
        return drawingRepository.findByDocumentIdAndPageNumberOrderBySortOrder(documentId, pageNumber)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private List<List<Point>> parseStrokeData(String strokeDataJson) {
        if (strokeDataJson == null || strokeDataJson.isEmpty()) return List.of();
        try {
            return objectMapper.readValue(strokeDataJson, new TypeReference<>() {});
        } catch (Exception e) {
            log.warn("Failed to parse strokeData", e);
            return List.of();
        }
    }

    private DrawingDto toDto(DrawingEntity entity) {
        List<List<Point>> strokeData = parseStrokeData(entity.getStrokeData());

        return DrawingDto.builder()
                .id(entity.getId())
                .documentId(entity.getDocumentId())
                .userId(entity.getUserId())
                .pageNumber(entity.getPageNumber() != null ? entity.getPageNumber() : 0)
                .strokeData(strokeData)
                .strokeType(entity.getStrokeType())
                .color(entity.getColor() != null ? entity.getColor() : "#000000")
                .opacity(entity.getOpacity() != null ? entity.getOpacity() : 1.0)
                .lineWidth(entity.getLineWidth() != null ? entity.getLineWidth() : 2.0)
                .toolType(entity.getToolType())
                .layerName(entity.getLayerName() != null ? entity.getLayerName() : "Default")
                .sortOrder(entity.getSortOrder() != null ? entity.getSortOrder() : 0)
                .hidden(Boolean.TRUE.equals(entity.getHidden()))
                .locked(Boolean.TRUE.equals(entity.getLocked()))
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    private DrawingEntity toEntity(DrawingDto dto) {
        DrawingEntity entity = new DrawingEntity();
        entity.setDocumentId(dto.documentId());
        entity.setUserId(dto.userId());
        entity.setPageNumber(dto.pageNumber());
        entity.setStrokeType(dto.strokeType());
        entity.setColor(dto.color() != null ? dto.color() : "#000000");
        entity.setOpacity(dto.opacity() != 0 ? dto.opacity() : 1.0);
        entity.setLineWidth(dto.lineWidth() != 0 ? dto.lineWidth() : 2.0);
        entity.setToolType(dto.toolType());
        entity.setLayerName(dto.layerName() != null ? dto.layerName() : "Default");
        entity.setSortOrder(dto.sortOrder());
        entity.setHidden(dto.hidden());
        entity.setLocked(dto.locked());

        if (dto.strokeData() != null && !dto.strokeData().isEmpty()) {
            try {
                entity.setStrokeData(objectMapper.writeValueAsString(dto.strokeData()));
            } catch (Exception e) {
                log.warn("Failed to serialize strokeData", e);
            }
        }

        return entity;
    }
}
