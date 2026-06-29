package com.docfusion.collaboration.service;

import com.docfusion.annotation.model.AnnotationDto;
import com.docfusion.annotation.service.AnnotationService;
import com.docfusion.highlight.model.HighlightDto;
import com.docfusion.highlight.service.HighlightService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CoAnnotationService {

    private final AnnotationService annotationService;
    private final HighlightService highlightService;
    private final SimpMessagingTemplate messagingTemplate;
    private final PresenceService presenceService;
    private final ActivityService activityService;

    private final Map<String, Map<UUID, LockInfo>> annotationLocks = new ConcurrentHashMap<>();

    private static class LockInfo {
        final UUID userId;
        final Instant acquiredAt;
        final String username;

        LockInfo(UUID userId, String username) {
            this.userId = userId;
            this.username = username;
            this.acquiredAt = Instant.now();
        }
    }

    public CoAnnotationService(AnnotationService annotationService, HighlightService highlightService,
                                SimpMessagingTemplate messagingTemplate, PresenceService presenceService,
                                ActivityService activityService) {
        this.annotationService = annotationService;
        this.highlightService = highlightService;
        this.messagingTemplate = messagingTemplate;
        this.presenceService = presenceService;
        this.activityService = activityService;
    }

    public AnnotationDto createAnnotation(AnnotationDto annotation, UUID userId, String username) {
        AnnotationDto created = annotationService.createAnnotation(annotation);
        broadcastAnnotationEvent(annotation.documentId(), "ANNOTATION_CREATED", created, userId, username);
        return created;
    }

    public AnnotationDto updateAnnotation(String annotationId, AnnotationDto annotation, UUID userId, String username) {
        AnnotationDto updated = annotationService.updateAnnotation(annotationId, annotation);
        broadcastAnnotationEvent(updated.documentId(), "ANNOTATION_UPDATED", updated, userId, username);
        return updated;
    }

    public void deleteAnnotation(String annotationId, UUID userId, String username) {
        String docId = getDocumentIdForAnnotation(annotationId);
        annotationService.deleteAnnotation(annotationId);
        broadcastAnnotationEvent(docId, "ANNOTATION_DELETED", null, userId, username);
    }

    public HighlightDto createHighlight(HighlightDto highlight, UUID userId, String username) {
        HighlightDto created = highlightService.createHighlight(highlight);
        broadcastHighlightEvent(created.documentId(), "HIGHLIGHT_CREATED", created, userId, username);
        return created;
    }

    public HighlightDto updateHighlight(String highlightId, HighlightDto highlight, UUID userId, String username) {
        HighlightDto updated = highlightService.updateHighlight(highlightId, highlight);
        broadcastHighlightEvent(updated.documentId(), "HIGHLIGHT_UPDATED", updated, userId, username);
        return updated;
    }

    public void deleteHighlight(String highlightId, UUID userId, String username) {
        String docId = getDocumentIdForHighlight(highlightId);
        highlightService.deleteHighlight(highlightId);
        broadcastHighlightEvent(docId, "HIGHLIGHT_DELETED", null, userId, username);
    }

    public boolean tryLockAnnotation(String documentId, UUID annotationId, UUID userId, String username) {
        Map<UUID, LockInfo> locks = annotationLocks.computeIfAbsent(documentId, k -> new ConcurrentHashMap<>());
        LockInfo existing = locks.get(annotationId);
        if (existing == null || existing.userId.equals(userId)) {
            locks.put(annotationId, new LockInfo(userId, username));
            messagingTemplate.convertAndSend("/topic/documents/" + documentId + "/locks",
                    Map.of("annotationId", annotationId.toString(), "lockedBy", userId.toString(),
                            "username", username, "locked", true));
            return true;
        }
        if (existing.acquiredAt.plusSeconds(30).isBefore(Instant.now())) {
            locks.put(annotationId, new LockInfo(userId, username));
            return true;
        }
        return false;
    }

    public void unlockAnnotation(String documentId, UUID annotationId, UUID userId) {
        Map<UUID, LockInfo> locks = annotationLocks.get(documentId);
        if (locks != null) {
            LockInfo lock = locks.get(annotationId);
            if (lock != null && lock.userId.equals(userId)) {
                locks.remove(annotationId);
                messagingTemplate.convertAndSend("/topic/documents/" + documentId + "/locks",
                        Map.of("annotationId", annotationId.toString(), "locked", false));
            }
        }
    }

    public List<Map<String, Object>> getAnnotationLocks(String documentId) {
        Map<UUID, LockInfo> locks = annotationLocks.get(documentId);
        if (locks == null) return List.of();
        return locks.entrySet().stream()
                .filter(e -> !e.getValue().acquiredAt.plusSeconds(30).isBefore(Instant.now()))
                .map(e -> Map.<String, Object>of(
                        "annotationId", e.getKey().toString(),
                        "lockedBy", e.getValue().userId.toString(),
                        "username", e.getValue().username))
                .toList();
    }

    private void broadcastAnnotationEvent(String documentId, String eventType, AnnotationDto annotation,
                                           UUID userId, String username) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("eventType", eventType);
        payload.put("annotation", annotation);
        payload.put("userId", userId.toString());
        payload.put("username", username);
        payload.put("timestamp", Instant.now().toString());
        messagingTemplate.convertAndSend("/topic/documents/" + documentId + "/annotations", payload);
    }

    private void broadcastHighlightEvent(String documentId, String eventType, HighlightDto highlight,
                                          UUID userId, String username) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("eventType", eventType);
        payload.put("highlight", highlight);
        payload.put("userId", userId.toString());
        payload.put("username", username);
        payload.put("timestamp", Instant.now().toString());
        messagingTemplate.convertAndSend("/topic/documents/" + documentId + "/highlights", payload);
    }

    private String getDocumentIdForAnnotation(String annotationId) {
        return annotationService.getAnnotation(annotationId).documentId();
    }

    private String getDocumentIdForHighlight(String highlightId) {
        return highlightService.getHighlight(highlightId).documentId();
    }
}
