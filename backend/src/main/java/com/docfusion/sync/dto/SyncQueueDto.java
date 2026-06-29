package com.docfusion.sync.dto;

import com.docfusion.sync.entity.SyncQueue;

import java.time.Instant;
import java.util.UUID;

public class SyncQueueDto {

    private UUID id;
    private UUID userId;
    private String entityType;
    private String entityId;
    private SyncQueue.OperationType operation;
    private String payload;
    private long clientVersion;
    private Long serverVersion;
    private SyncQueue.SyncStatus status;
    private int retryCount;
    private String errorMessage;
    private Instant createdAt;
    private Instant updatedAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getEntityType() { return entityType; }
    public void setEntityType(String entityType) { this.entityType = entityType; }
    public String getEntityId() { return entityId; }
    public void setEntityId(String entityId) { this.entityId = entityId; }
    public SyncQueue.OperationType getOperation() { return operation; }
    public void setOperation(SyncQueue.OperationType operation) { this.operation = operation; }
    public String getPayload() { return payload; }
    public void setPayload(String payload) { this.payload = payload; }
    public long getClientVersion() { return clientVersion; }
    public void setClientVersion(long clientVersion) { this.clientVersion = clientVersion; }
    public Long getServerVersion() { return serverVersion; }
    public void setServerVersion(Long serverVersion) { this.serverVersion = serverVersion; }
    public SyncQueue.SyncStatus getStatus() { return status; }
    public void setStatus(SyncQueue.SyncStatus status) { this.status = status; }
    public int getRetryCount() { return retryCount; }
    public void setRetryCount(int retryCount) { this.retryCount = retryCount; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public static SyncQueueDto fromEntity(SyncQueue entity) {
        SyncQueueDto dto = new SyncQueueDto();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setEntityType(entity.getEntityType());
        dto.setEntityId(entity.getEntityId());
        dto.setOperation(entity.getOperation());
        dto.setPayload(entity.getPayload());
        dto.setClientVersion(entity.getClientVersion());
        dto.setServerVersion(entity.getServerVersion());
        dto.setStatus(entity.getStatus());
        dto.setRetryCount(entity.getRetryCount());
        dto.setErrorMessage(entity.getErrorMessage());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
