package com.docfusion.collaboration.handler;

import com.docfusion.collaboration.dto.PresenceDto;
import com.docfusion.collaboration.service.ActivityService;
import com.docfusion.collaboration.service.CoAnnotationService;
import com.docfusion.collaboration.service.PresenceService;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.util.Map;
import java.util.UUID;

@Controller
public class CollaborationHandler {

    private final SimpMessagingTemplate messagingTemplate;
    private final PresenceService presenceService;
    private final ActivityService activityService;
    private final CoAnnotationService coAnnotationService;

    public CollaborationHandler(SimpMessagingTemplate messagingTemplate, PresenceService presenceService,
                                ActivityService activityService, CoAnnotationService coAnnotationService) {
        this.messagingTemplate = messagingTemplate;
        this.presenceService = presenceService;
        this.activityService = activityService;
        this.coAnnotationService = coAnnotationService;
    }

    @MessageMapping("/documents/{documentId}/join")
    public void joinDocument(@DestinationVariable String documentId, @Payload Map<String, Object> payload,
                              Principal principal, SimpMessageHeaderAccessor headerAccessor) {
        String userId = principal.getName();
        PresenceDto presence = new PresenceDto();
        presence.setUserId(UUID.fromString(userId));
        presence.setUsername((String) payload.getOrDefault("username", "Unknown"));
        presence.setDisplayName((String) payload.getOrDefault("displayName", "Unknown"));
        presence.setStatus("online");
        presence.setCurrentPage((int) payload.getOrDefault("currentPage", 1));
        presence.setLastHeartbeat(System.currentTimeMillis());

        headerAccessor.getSessionAttributes().put("documentId", documentId);
        headerAccessor.getSessionAttributes().put("userId", userId);

        presenceService.joinDocument(headerAccessor.getSessionId(), UUID.fromString(documentId), presence);
        broadcastPresence(documentId);

        activityService.recordActivity(UUID.fromString(documentId), UUID.fromString(userId),
                (String) payload.getOrDefault("username", "Unknown"),
                (String) payload.getOrDefault("displayName", "Unknown"),
                "USER_JOINED", "Joined the document", null, null);
    }

    @MessageMapping("/documents/{documentId}/page")
    public void pageChange(@DestinationVariable String documentId, @Payload Map<String, Object> payload,
                            Principal principal) {
        String userId = principal.getName();
        int page = (int) payload.getOrDefault("page", 1);
        String activity = (String) payload.getOrDefault("activity", "viewing");
        presenceService.updatePresence(documentId, UUID.fromString(userId), page, activity);
        broadcastPresence(documentId);
    }

    @MessageMapping("/documents/{documentId}/heartbeat")
    public void heartbeat(@DestinationVariable String documentId, Principal principal) {
        presenceService.heartbeat(UUID.fromString(principal.getName()), documentId);
    }

    @MessageMapping("/documents/{documentId}/annotations/lock")
    public void lockAnnotation(@DestinationVariable String documentId, @Payload Map<String, Object> payload,
                                Principal principal) {
        UUID annotationId = UUID.fromString((String) payload.get("annotationId"));
        String username = (String) payload.getOrDefault("username", "Unknown");
        coAnnotationService.tryLockAnnotation(documentId, annotationId,
                UUID.fromString(principal.getName()), username);
    }

    @MessageMapping("/documents/{documentId}/annotations/unlock")
    public void unlockAnnotation(@DestinationVariable String documentId, @Payload Map<String, Object> payload,
                                  Principal principal) {
        UUID annotationId = UUID.fromString((String) payload.get("annotationId"));
        coAnnotationService.unlockAnnotation(documentId, annotationId,
                UUID.fromString(principal.getName()));
    }

    @EventListener
    public void handleDisconnect(SessionDisconnectEvent event) {
        SimpMessageHeaderAccessor headerAccessor = SimpMessageHeaderAccessor.wrap(event.getMessage());
        String documentId = (String) headerAccessor.getSessionAttributes().get("documentId");
        String userId = (String) headerAccessor.getSessionAttributes().get("userId");
        if (userId != null) {
            presenceService.disconnectUser(UUID.fromString(userId));
            if (documentId != null) {
                broadcastPresence(documentId);
            }
        }
    }

    private void broadcastPresence(String documentId) {
        var onlineUsers = presenceService.getOnlineUsers(documentId);
        int count = onlineUsers.size();
        messagingTemplate.convertAndSend("/topic/documents/" + documentId + "/presence",
                Map.of("users", onlineUsers, "count", count));
    }
}
