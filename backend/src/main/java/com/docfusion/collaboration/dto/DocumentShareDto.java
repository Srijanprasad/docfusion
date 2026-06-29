package com.docfusion.collaboration.dto;

import java.time.Instant;
import java.util.UUID;

public class DocumentShareDto {
    private UUID id;
    private UUID documentId;
    private String documentName;
    private UUID sharedBy;
    private String sharedByName;
    private UUID sharedWith;
    private String sharedWithName;
    private String permission;
    private String status;
    private Instant expiresAt;
    private String message;
    private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }
    public String getDocumentName() { return documentName; }
    public void setDocumentName(String documentName) { this.documentName = documentName; }
    public UUID getSharedBy() { return sharedBy; }
    public void setSharedBy(UUID sharedBy) { this.sharedBy = sharedBy; }
    public String getSharedByName() { return sharedByName; }
    public void setSharedByName(String sharedByName) { this.sharedByName = sharedByName; }
    public UUID getSharedWith() { return sharedWith; }
    public void setSharedWith(UUID sharedWith) { this.sharedWith = sharedWith; }
    public String getSharedWithName() { return sharedWithName; }
    public void setSharedWithName(String sharedWithName) { this.sharedWithName = sharedWithName; }
    public String getPermission() { return permission; }
    public void setPermission(String permission) { this.permission = permission; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
