package com.docfusion.bookmark.model;

import java.time.Instant;
import java.util.UUID;

public record BookmarkDto(
        UUID id,
        String documentId,
        String userId,
        String title,
        int pageNumber,
        double zoomLevel,
        String color,
        String category,
        String description,
        boolean pinned,
        Instant createdAt,
        Instant updatedAt
) {
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private String documentId;
        private String userId;
        private String title;
        private int pageNumber;
        private double zoomLevel = 1.0;
        private String color = "#4285F4";
        private String category;
        private String description;
        private boolean pinned;
        private Instant createdAt = Instant.now();
        private Instant updatedAt = Instant.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder createdAt(Instant createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(Instant updatedAt) { this.updatedAt = updatedAt; return this; }
        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder userId(String userId) { this.userId = userId; return this; }
        public Builder title(String title) { this.title = title; return this; }
        public Builder pageNumber(int pageNumber) { this.pageNumber = pageNumber; return this; }
        public Builder zoomLevel(double zoomLevel) { this.zoomLevel = zoomLevel; return this; }
        public Builder color(String color) { this.color = color; return this; }
        public Builder category(String category) { this.category = category; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder pinned(boolean pinned) { this.pinned = pinned; return this; }
        public BookmarkDto build() {
            return new BookmarkDto(id, documentId, userId, title, pageNumber, zoomLevel,
                    color, category, description, pinned, createdAt, updatedAt);
        }
    }
}
