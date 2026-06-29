package com.docfusion.collaboration.dto;

import java.time.Instant;
import java.util.UUID;

public class CollaborationSessionDto {
    private UUID id;
    private UUID documentId;
    private UUID ownerId;
    private String title;
    private String status;
    private Instant startedAt;
    private Instant endedAt;
    private int participantCount;
    private boolean allowAnnotation;
    private boolean allowComment;
    private boolean allowDrawing;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getDocumentId() { return documentId; }
    public void setDocumentId(UUID documentId) { this.documentId = documentId; }
    public UUID getOwnerId() { return ownerId; }
    public void setOwnerId(UUID ownerId) { this.ownerId = ownerId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getEndedAt() { return endedAt; }
    public void setEndedAt(Instant endedAt) { this.endedAt = endedAt; }
    public int getParticipantCount() { return participantCount; }
    public void setParticipantCount(int participantCount) { this.participantCount = participantCount; }
    public boolean isAllowAnnotation() { return allowAnnotation; }
    public void setAllowAnnotation(boolean allowAnnotation) { this.allowAnnotation = allowAnnotation; }
    public boolean isAllowComment() { return allowComment; }
    public void setAllowComment(boolean allowComment) { this.allowComment = allowComment; }
    public boolean isAllowDrawing() { return allowDrawing; }
    public void setAllowDrawing(boolean allowDrawing) { this.allowDrawing = allowDrawing; }
}
