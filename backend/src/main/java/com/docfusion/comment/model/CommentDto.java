package com.docfusion.comment.model;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CommentDto(
        UUID id,
        String documentId,
        String userId,
        String authorName,
        int pageNumber,
        String content,
        String status,
        List<CommentDto> replies,
        String parentId,
        boolean resolved,
        Instant createdAt,
        Instant updatedAt
) {
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id = UUID.randomUUID();
        private String documentId;
        private String userId;
        private String authorName;
        private int pageNumber;
        private String content;
        private String status = "ACTIVE";
        private List<CommentDto> replies = List.of();
        private String parentId;
        private boolean resolved;
        private Instant createdAt = Instant.now();
        private Instant updatedAt = Instant.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder createdAt(Instant createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(Instant updatedAt) { this.updatedAt = updatedAt; return this; }
        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder userId(String userId) { this.userId = userId; return this; }
        public Builder authorName(String authorName) { this.authorName = authorName; return this; }
        public Builder pageNumber(int pageNumber) { this.pageNumber = pageNumber; return this; }
        public Builder content(String content) { this.content = content; return this; }
        public Builder status(String status) { this.status = status; return this; }
        public Builder replies(List<CommentDto> replies) { this.replies = replies; return this; }
        public Builder parentId(String parentId) { this.parentId = parentId; return this; }
        public Builder resolved(boolean resolved) { this.resolved = resolved; return this; }
        public CommentDto build() {
            return new CommentDto(id, documentId, userId, authorName, pageNumber,
                    content, status, replies, parentId, resolved, createdAt, updatedAt);
        }
    }
}
