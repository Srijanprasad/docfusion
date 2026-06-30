package com.docfusion.drawing.model;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record DrawingDto(
        UUID id,
        String documentId,
        String userId,
        int pageNumber,
        List<List<Point>> strokeData,
        String strokeType,
        String color,
        double opacity,
        double lineWidth,
        String toolType,
        String layerName,
        int sortOrder,
        boolean hidden,
        boolean locked,
        Instant createdAt,
        Instant updatedAt
) {
    public static Builder builder() {
        return new Builder();
    }

    public record Point(double x, double y) {}

    public static class Builder {
        private UUID id = UUID.randomUUID();
        private String documentId;
        private String userId;
        private int pageNumber;
        private List<List<Point>> strokeData;
        private String strokeType;
        private String color = "#000000";
        private double opacity = 1.0;
        private double lineWidth = 2.0;
        private String toolType;
        private String layerName = "Default";
        private int sortOrder;
        private boolean hidden;
        private boolean locked;
        private Instant createdAt = Instant.now();
        private Instant updatedAt = Instant.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder userId(String userId) { this.userId = userId; return this; }
        public Builder pageNumber(int pageNumber) { this.pageNumber = pageNumber; return this; }
        public Builder strokeData(List<List<Point>> strokeData) { this.strokeData = strokeData; return this; }
        public Builder strokeType(String strokeType) { this.strokeType = strokeType; return this; }
        public Builder color(String color) { this.color = color; return this; }
        public Builder opacity(double opacity) { this.opacity = opacity; return this; }
        public Builder lineWidth(double lineWidth) { this.lineWidth = lineWidth; return this; }
        public Builder toolType(String toolType) { this.toolType = toolType; return this; }
        public Builder layerName(String layerName) { this.layerName = layerName; return this; }
        public Builder sortOrder(int sortOrder) { this.sortOrder = sortOrder; return this; }
        public Builder hidden(boolean hidden) { this.hidden = hidden; return this; }
        public Builder locked(boolean locked) { this.locked = locked; return this; }
        public Builder createdAt(Instant createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(Instant updatedAt) { this.updatedAt = updatedAt; return this; }

        public DrawingDto build() {
            return new DrawingDto(id, documentId, userId, pageNumber, strokeData, strokeType,
                    color, opacity, lineWidth, toolType, layerName, sortOrder, hidden, locked,
                    createdAt, updatedAt);
        }
    }
}
