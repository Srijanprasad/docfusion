package com.docfusion.highlight.model;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record HighlightDto(
        UUID id,
        String documentId,
        String userId,
        int pageNumber,
        String color,
        double opacity,
        String type,
        List<QuadPoint> quadPoints,
        String note,
        String noteContent,
        Instant createdAt,
        Instant updatedAt
) {
    public static Builder builder() {
        return new Builder();
    }

    public record QuadPoint(double x1, double y1, double x2, double y2, double x3, double y3, double x4, double y4) {}

    public static class Builder {
        private UUID id = UUID.randomUUID();
        private String documentId;
        private String userId;
        private int pageNumber;
        private String color = "#FFEB3B";
        private double opacity = 0.4;
        private String type = "HIGHLIGHT";
        private List<QuadPoint> quadPoints = List.of();
        private String note;
        private String noteContent;
        private Instant createdAt = Instant.now();
        private Instant updatedAt = Instant.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder userId(String userId) { this.userId = userId; return this; }
        public Builder pageNumber(int pageNumber) { this.pageNumber = pageNumber; return this; }
        public Builder color(String color) { this.color = color; return this; }
        public Builder opacity(double opacity) { this.opacity = opacity; return this; }
        public Builder type(String type) { this.type = type; return this; }
        public Builder quadPoints(List<QuadPoint> quadPoints) { this.quadPoints = quadPoints; return this; }
        public Builder note(String note) { this.note = note; return this; }
        public Builder noteContent(String noteContent) { this.noteContent = noteContent; return this; }
        public Builder createdAt(Instant createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(Instant updatedAt) { this.updatedAt = updatedAt; return this; }
        public HighlightDto build() {
            return new HighlightDto(id, documentId, userId, pageNumber, color, opacity,
                    type, quadPoints, note, noteContent, createdAt, updatedAt);
        }
    }
}
