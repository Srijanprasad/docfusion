package com.docfusion.drawing.service;

import com.docfusion.annotation.model.AnnotationDto;
import com.docfusion.annotation.service.AnnotationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class DrawingService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(DrawingService.class);

    private static final List<String> DRAWING_TYPES = List.of(
            "PENCIL", "BRUSH", "MARKER", "PEN", "ARROW", "LINE",
            "RECTANGLE", "CIRCLE", "ELLIPSE", "POLYGON", "FREEHAND"
    );

    private final AnnotationService annotationService;

    public List<AnnotationDto> getDrawings(String documentId, Integer pageNumber) {
        return annotationService.getAnnotations(documentId, pageNumber).stream()
                .filter(a -> DRAWING_TYPES.contains(a.annotationType().toUpperCase()))
                .toList();
    }

    @Transactional
    public AnnotationDto createDrawing(AnnotationDto drawing) {
        if (!DRAWING_TYPES.contains(drawing.annotationType().toUpperCase())) {
            throw new IllegalArgumentException("Invalid drawing type: " + drawing.annotationType());
        }
        return annotationService.createAnnotation(drawing);
    }

    @Transactional
    public AnnotationDto updateDrawing(String id, AnnotationDto drawing) {
        return annotationService.updateAnnotation(id, drawing);
    }

    @Transactional
    public void deleteDrawing(String id) {
        annotationService.deleteAnnotation(id);
    }
}
