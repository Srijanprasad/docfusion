package com.docfusion.collaboration.controller;

import com.docfusion.collaboration.dto.ActivityDto;
import com.docfusion.collaboration.dto.CollaborationSessionDto;
import com.docfusion.collaboration.dto.CreateShareRequest;
import com.docfusion.collaboration.dto.DocumentShareDto;
import com.docfusion.collaboration.entity.DocumentShare.SharePermission;
import com.docfusion.collaboration.service.ActivityService;
import com.docfusion.collaboration.service.CoAnnotationService;
import com.docfusion.collaboration.service.CollaborationSessionService;
import com.docfusion.collaboration.service.DocumentShareService;
import com.docfusion.collaboration.service.PresenceService;
import com.docfusion.util.SecurityUtils;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/collaboration")
public class CollaborationController {

    private final CollaborationSessionService sessionService;
    private final DocumentShareService shareService;
    private final PresenceService presenceService;
    private final ActivityService activityService;
    private final CoAnnotationService coAnnotationService;

    public CollaborationController(CollaborationSessionService sessionService, DocumentShareService shareService,
                                    PresenceService presenceService, ActivityService activityService,
                                    CoAnnotationService coAnnotationService) {
        this.sessionService = sessionService;
        this.shareService = shareService;
        this.presenceService = presenceService;
        this.activityService = activityService;
        this.coAnnotationService = coAnnotationService;
    }

    // ─── Sessions ────────────────────────────────────────────────────

    @PostMapping("/sessions")
    public ResponseEntity<CollaborationSessionDto> createSession(@RequestBody Map<String, Object> request) {
        UUID documentId = UUID.fromString((String) request.get("documentId"));
        String title = (String) request.getOrDefault("title", "Collaboration Session");
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(sessionService.createSession(documentId, userId, title));
    }

    @GetMapping("/sessions/{id}")
    public ResponseEntity<CollaborationSessionDto> getSession(@PathVariable UUID id) {
        return sessionService.getSession(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<CollaborationSessionDto>> getSessions(@RequestParam UUID documentId) {
        return ResponseEntity.ok(sessionService.getSessionsForDocument(documentId));
    }

    @PutMapping("/sessions/{id}")
    public ResponseEntity<CollaborationSessionDto> updateSession(@PathVariable UUID id,
                                                                   @RequestBody Map<String, Object> request) {
        String title = (String) request.get("title");
        Boolean allowAnnotation = (Boolean) request.get("allowAnnotation");
        Boolean allowComment = (Boolean) request.get("allowComment");
        Boolean allowDrawing = (Boolean) request.get("allowDrawing");
        return ResponseEntity.ok(sessionService.updateSession(id, title, allowAnnotation, allowComment, allowDrawing));
    }

    @PostMapping("/sessions/{id}/end")
    public ResponseEntity<Void> endSession(@PathVariable UUID id) {
        sessionService.endSession(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/sessions/{id}/pause")
    public ResponseEntity<Void> pauseSession(@PathVariable UUID id) {
        sessionService.pauseSession(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/sessions/{id}/resume")
    public ResponseEntity<Void> resumeSession(@PathVariable UUID id) {
        sessionService.resumeSession(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable UUID id) {
        sessionService.deleteSession(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Sharing ──────────────────────────────────────────────────────

    @PostMapping("/shares")
    public ResponseEntity<DocumentShareDto> createShare(@RequestBody CreateShareRequest request) {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(shareService.createShare(request, userId));
    }

    @GetMapping("/shares/received")
    public ResponseEntity<List<DocumentShareDto>> getReceivedShares() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(shareService.getSharesForUser(userId));
    }

    @GetMapping("/shares/sent")
    public ResponseEntity<List<DocumentShareDto>> getSentShares() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(shareService.getSharesByUser(userId));
    }

    @GetMapping("/shares/document/{documentId}")
    public ResponseEntity<List<DocumentShareDto>> getDocumentShares(@PathVariable UUID documentId) {
        return ResponseEntity.ok(shareService.getSharesForDocument(documentId));
    }

    @PostMapping("/shares/{id}/accept")
    public ResponseEntity<DocumentShareDto> acceptShare(@PathVariable UUID id) {
        return ResponseEntity.ok(shareService.respondToShare(id, true));
    }

    @PostMapping("/shares/{id}/decline")
    public ResponseEntity<DocumentShareDto> declineShare(@PathVariable UUID id) {
        return ResponseEntity.ok(shareService.respondToShare(id, false));
    }

    @PostMapping("/shares/{id}/revoke")
    public ResponseEntity<Void> revokeShare(@PathVariable UUID id) {
        shareService.revokeShare(id);
        return ResponseEntity.ok().build();
    }

    // ─── Presence ─────────────────────────────────────────────────────

    @GetMapping("/presence/{documentId}")
    public ResponseEntity<Map<String, Object>> getPresence(@PathVariable UUID documentId) {
        var users = presenceService.getOnlineUsers(documentId.toString());
        return ResponseEntity.ok(Map.of("users", users, "count", users.size()));
    }

    // ─── Activities ───────────────────────────────────────────────────

    @GetMapping("/activities/{documentId}")
    public ResponseEntity<List<ActivityDto>> getActivities(
            @PathVariable UUID documentId,
            @RequestParam(defaultValue = "50") int limit) {
        return ResponseEntity.ok(activityService.getRecentActivities(documentId, limit));
    }

    // ─── Annotation Locks ─────────────────────────────────────────────

    @GetMapping("/locks/{documentId}")
    public ResponseEntity<List<Map<String, Object>>> getAnnotationLocks(@PathVariable String documentId) {
        return ResponseEntity.ok(coAnnotationService.getAnnotationLocks(documentId));
    }

    // ─── Access Check ─────────────────────────────────────────────────

    @GetMapping("/access/{documentId}")
    public ResponseEntity<Map<String, Object>> checkAccess(@PathVariable UUID documentId) {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        boolean canView = shareService.hasAccess(documentId, userId, SharePermission.VIEW);
        boolean canAnnotate = shareService.hasAccess(documentId, userId, SharePermission.ANNOTATE);
        boolean canEdit = shareService.hasAccess(documentId, userId, SharePermission.EDIT);
        return ResponseEntity.ok(Map.of(
                "canView", canView,
                "canAnnotate", canAnnotate,
                "canEdit", canEdit
        ));
    }
}
