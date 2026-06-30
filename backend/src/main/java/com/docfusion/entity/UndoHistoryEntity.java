package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "undo_history", indexes = {
        @Index(name = "idx_undo_document", columnList = "document_id"),
})
public class UndoHistoryEntity extends BaseEntity {

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "action_type", nullable = false, length = 50)
    private String actionType;

    @Lob
    @Column(name = "action_data", columnDefinition = "TEXT")
    private String actionData;

    @Column(name = "entity_type", length = 50)
    private String entityType;

    @Column(name = "entity_id", length = 36)
    private String entityId;

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "timestamp")
    private Instant timestamp;

    public UndoHistoryEntity() {}

    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
    public String getActionType() { return actionType; }
    public void setActionType(String actionType) { this.actionType = actionType; }
    public String getActionData() { return actionData; }
    public void setActionData(String actionData) { this.actionData = actionData; }
    public String getEntityType() { return entityType; }
    public void setEntityType(String entityType) { this.entityType = entityType; }
    public String getEntityId() { return entityId; }
    public void setEntityId(String entityId) { this.entityId = entityId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
}
