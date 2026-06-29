package com.docfusion.annotation.model;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record AnnotationDto(
        UUID id,
        String documentId,
        String userId,
        String annotationType,
        int pageNumber,
        double xPosition,
        double yPosition,
        double width,
        double height,
        double rotation,
        String color,
        double opacity,
        double lineWidth,
        double fontSize,
        String fontFamily,
        String content,
        String richText,
        String pageSnapshotPath,
        int sortOrder,
        boolean hidden,
        boolean locked,
        String status,
        Instant createdAt,
        Instant updatedAt,
        Map<String, Object> customProperties
) {
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private UUID id = UUID.randomUUID();
        private String documentId;
        private String userId;
        private String annotationType;
        private int pageNumber;
        private double xPosition;
        private double yPosition;
        private double width;
        private double height;
        private double rotation;
        private String color = "#FFEB3B";
        private double opacity = 1.0;
        private double lineWidth = 1.0;
        private double fontSize = 12.0;
        private String fontFamily = "Inter";
        private String content;
        private String richText;
        private String pageSnapshotPath;
        private int sortOrder;
        private boolean hidden;
        private boolean locked;
        private String status = "ACTIVE";
        private Instant createdAt = Instant.now();
        private Instant updatedAt = Instant.now();
        private Map<String, Object> customProperties = Map.of();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder createdAt(Instant createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(Instant updatedAt) { this.updatedAt = updatedAt; return this; }
        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder userId(String userId) { this.userId = userId; return this; }
        public Builder annotationType(String annotationType) { this.annotationType = annotationType; return this; }
        public Builder pageNumber(int pageNumber) { this.pageNumber = pageNumber; return this; }
        public Builder xPosition(double xPosition) { this.xPosition = xPosition; return this; }
        public Builder yPosition(double yPosition) { this.yPosition = yPosition; return this; }
        public Builder width(double width) { this.width = width; return this; }
        public Builder height(double height) { this.height = height; return this; }
        public Builder rotation(double rotation) { this.rotation = rotation; return this; }
        public Builder color(String color) { this.color = color; return this; }
        public Builder opacity(double opacity) { this.opacity = opacity; return this; }
        public Builder lineWidth(double lineWidth) { this.lineWidth = lineWidth; return this; }
        public Builder fontSize(double fontSize) { this.fontSize = fontSize; return this; }
        public Builder fontFamily(String fontFamily) { this.fontFamily = fontFamily; return this; }
        public Builder content(String content) { this.content = content; return this; }
        public Builder richText(String richText) { this.richText = richText; return this; }
        public Builder pageSnapshotPath(String pageSnapshotPath) { this.pageSnapshotPath = pageSnapshotPath; return this; }
        public Builder sortOrder(int sortOrder) { this.sortOrder = sortOrder; return this; }
        public Builder hidden(boolean hidden) { this.hidden = hidden; return this; }
        public Builder locked(boolean locked) { this.locked = locked; return this; }
        public Builder status(String status) { this.status = status; return this; }
        public Builder customProperties(Map<String, Object> customProperties) { this.customProperties = customProperties; return this; }

        public AnnotationDto build() {
            return new AnnotationDto(id, documentId, userId, annotationType, pageNumber,
                    xPosition, yPosition, width, height, rotation, color, opacity,
                    lineWidth, fontSize, fontFamily, content, richText, pageSnapshotPath,
                    sortOrder, hidden, locked, status, createdAt, updatedAt, customProperties);
        }
    }
}
