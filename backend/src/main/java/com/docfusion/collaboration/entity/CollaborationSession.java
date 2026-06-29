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
@Table(name = "collaboration_sessions")
public class CollaborationSession extends BaseEntity {

    @Column(name = "document_id", nullable = false, length = 36)
    private UUID documentId;

    @Column(name = "owner_id", nullable = false, length = 36)
    private UUID ownerId;

    @Column(name = "title", length = 255)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private SessionStatus status = SessionStatus.ACTIVE;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt = Instant.now();

    @Column(name = "ended_at")
    private Instant endedAt;

    @Column(name = "max_participants")
    private Integer maxParticipants = 10;

    @Column(name = "allow_annotation", nullable = false)
    private boolean allowAnnotation = true;

    @Column(name = "allow_comment", nullable = false)
    private boolean allowComment = true;

    @Column(name = "allow_drawing", nullable = false)
    private boolean allowDrawing = true;

    public enum SessionStatus {
        ACTIVE, PAUSED, ENDED
    }

    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }
    public UUID getOwnerId() { return ownerId; }
    public void setOwnerId(UUID ownerId) { this.ownerId = ownerId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public SessionStatus getStatus() { return status; }
    public void setStatus(SessionStatus status) { this.status = status; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getEndedAt() { return endedAt; }
    public void setEndedAt(Instant endedAt) { this.endedAt = endedAt; }
    public Integer getMaxParticipants() { return maxParticipants; }
    public void setMaxParticipants(Integer maxParticipants) { this.maxParticipants = maxParticipants; }
    public boolean isAllowAnnotation() { return allowAnnotation; }
    public void setAllowAnnotation(boolean allowAnnotation) { this.allowAnnotation = allowAnnotation; }
    public boolean isAllowComment() { return allowComment; }
    public void setAllowComment(boolean allowComment) { this.allowComment = allowComment; }
    public boolean isAllowDrawing() { return allowDrawing; }
    public void setAllowDrawing(boolean allowDrawing) { this.allowDrawing = allowDrawing; }
}
