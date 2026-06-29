package com.docfusion.sync.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sync_conflicts")
public class SyncConflict {

    public enum ConflictResolution {
        NONE, USE_CLIENT, USE_SERVER, MERGE
    }

    @Id
    @Column(name = "id", nullable = false, length = 36)
    private UUID id = UUID.randomUUID();

    @Column(name = "user_id", nullable = false, length = 36)
    private UUID userId;

    @Column(name = "entity_type", nullable = false, length = 50)
    private String entityType;

    @Column(name = "entity_id", nullable = false, length = 36)
    private String entityId;

    @Lob
    @Column(name = "client_payload", columnDefinition = "TEXT")
    private String clientPayload;

    @Lob
    @Column(name = "server_payload", columnDefinition = "TEXT")
    private String serverPayload;

    @Lob
    @Column(name = "merged_payload", columnDefinition = "TEXT")
    private String mergedPayload;

    @Enumerated(EnumType.STRING)
    @Column(name = "resolution", nullable = false, length = 20)
    private ConflictResolution resolution = ConflictResolution.NONE;

    @Column(name = "resolved_by", length = 36)
    private UUID resolvedBy;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getEntityType() { return entityType; }
    public void setEntityType(String entityType) { this.entityType = entityType; }
    public String getEntityId() { return entityId; }
    public void setEntityId(String entityId) { this.entityId = entityId; }
    public String getClientPayload() { return clientPayload; }
    public void setClientPayload(String clientPayload) { this.clientPayload = clientPayload; }
    public String getServerPayload() { return serverPayload; }
    public void setServerPayload(String serverPayload) { this.serverPayload = serverPayload; }
    public String getMergedPayload() { return mergedPayload; }
    public void setMergedPayload(String mergedPayload) { this.mergedPayload = mergedPayload; }
    public ConflictResolution getResolution() { return resolution; }
    public void setResolution(ConflictResolution resolution) { this.resolution = resolution; }
    public UUID getResolvedBy() { return resolvedBy; }
    public void setResolvedBy(UUID resolvedBy) { this.resolvedBy = resolvedBy; }
    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
