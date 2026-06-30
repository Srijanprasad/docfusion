package com.docfusion.navigation.model;

import java.time.Instant;
import java.util.UUID;

public record NavigationHistoryDto(
        UUID id,
        String documentId,
        String userId,
        int pageNumber,
        double zoomLevel,
        double scrollPositionX,
        double scrollPositionY,
        Instant visitedAt
) {
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private UUID id = UUID.randomUUID();
        private String documentId;
        private String userId;
        private int pageNumber;
        private double zoomLevel = 1.0;
        private double scrollPositionX;
        private double scrollPositionY;
        private Instant visitedAt = Instant.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder userId(String userId) { this.userId = userId; return this; }
        public Builder pageNumber(int pageNumber) { this.pageNumber = pageNumber; return this; }
        public Builder zoomLevel(double zoomLevel) { this.zoomLevel = zoomLevel; return this; }
        public Builder scrollPositionX(double scrollPositionX) { this.scrollPositionX = scrollPositionX; return this; }
        public Builder scrollPositionY(double scrollPositionY) { this.scrollPositionY = scrollPositionY; return this; }
        public Builder visitedAt(Instant visitedAt) { this.visitedAt = visitedAt; return this; }

        public NavigationHistoryDto build() {
            return new NavigationHistoryDto(id, documentId, userId, pageNumber, zoomLevel,
                    scrollPositionX, scrollPositionY, visitedAt);
        }
    }
}
