package com.docfusion.sync.dto;

import com.docfusion.sync.entity.SyncConflict;

import java.time.Instant;
import java.util.UUID;

public class SyncConflictDto {

    private UUID id;
    private UUID userId;
    private String entityType;
    private String entityId;
    private String clientPayload;
    private String serverPayload;
    private String mergedPayload;
    private SyncConflict.ConflictResolution resolution;
    private Instant createdAt;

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
    public SyncConflict.ConflictResolution getResolution() { return resolution; }
    public void setResolution(SyncConflict.ConflictResolution resolution) { this.resolution = resolution; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public static SyncConflictDto fromEntity(SyncConflict entity) {
        SyncConflictDto dto = new SyncConflictDto();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setEntityType(entity.getEntityType());
        dto.setEntityId(entity.getEntityId());
        dto.setClientPayload(entity.getClientPayload());
        dto.setServerPayload(entity.getServerPayload());
        dto.setMergedPayload(entity.getMergedPayload());
        dto.setResolution(entity.getResolution());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
