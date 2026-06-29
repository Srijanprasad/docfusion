package com.docfusion.collaboration.dto;

import java.util.UUID;

public class CreateShareRequest {
    private UUID documentId;
    private UUID sharedWith;
    private String permission;
    private String message;

    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }
    public UUID getSharedWith() { return sharedWith; }
    public void setSharedWith(UUID sharedWith) { this.sharedWith = sharedWith; }
    public String getPermission() { return permission; }
    public void setPermission(String permission) { this.permission = permission; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
