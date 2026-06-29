package com.docfusion.collaboration.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "document_shares")
public class DocumentShare extends BaseEntity {

    @Column(name = "document_id", nullable = false, length = 36)
    private UUID documentId;

    @Column(name = "shared_by", nullable = false, length = 36)
    private UUID sharedBy;

    @Column(name = "shared_with", nullable = false, length = 36)
    private UUID sharedWith;

    @Enumerated(EnumType.STRING)
    @Column(name = "permission", nullable = false, length = 20)
    private SharePermission permission = SharePermission.VIEW;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ShareStatus status = ShareStatus.PENDING;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "message", length = 500)
    private String message;

    @Column(name = "accepted_at")
    private Instant acceptedAt;

    public enum SharePermission {
        VIEW, ANNOTATE, EDIT, ADMIN
    }

    public enum ShareStatus {
        PENDING, ACCEPTED, DECLINED, REVOKED, EXPIRED
    }

    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }
    public UUID getSharedBy() { return sharedBy; }
    public void setSharedBy(UUID sharedBy) { this.sharedBy = sharedBy; }
    public UUID getSharedWith() { return sharedWith; }
    public void setSharedWith(UUID sharedWith) { this.sharedWith = sharedWith; }
    public SharePermission getPermission() { return permission; }
    public void setPermission(SharePermission permission) { this.permission = permission; }
    public ShareStatus getStatus() { return status; }
    public void setStatus(ShareStatus status) { this.status = status; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Instant getAcceptedAt() { return acceptedAt; }
    public void setAcceptedAt(Instant acceptedAt) { this.acceptedAt = acceptedAt; }
}
