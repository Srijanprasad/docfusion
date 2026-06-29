package com.docfusion.collaboration.service;

import com.docfusion.collaboration.dto.PresenceDto;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class PresenceService {

    private final Map<String, Map<UUID, PresenceDto>> documentPresence = new ConcurrentHashMap<>();

    public void joinDocument(String sessionId, UUID documentId, PresenceDto presence) {
        documentPresence.computeIfAbsent(documentId.toString(), k -> new ConcurrentHashMap<>())
                .put(presence.getUserId(), presence);
    }

    public void updatePresence(String documentId, UUID userId, int currentPage, String activity) {
        Map<UUID, PresenceDto> users = documentPresence.get(documentId);
        if (users != null && users.containsKey(userId)) {
            PresenceDto presence = users.get(userId);
            presence.setCurrentPage(currentPage);
            presence.setActivity(activity);
            presence.setLastHeartbeat(System.currentTimeMillis());
        }
    }

    public void disconnectUser(UUID userId) {
        documentPresence.values().forEach(map -> map.remove(userId));
    }

    public void disconnectUserFromDocument(UUID userId, String documentId) {
        Map<UUID, PresenceDto> users = documentPresence.get(documentId);
        if (users != null) users.remove(userId);
    }

    public List<PresenceDto> getOnlineUsers(String documentId) {
        Map<UUID, PresenceDto> users = documentPresence.get(documentId);
        if (users == null) return List.of();
        long now = System.currentTimeMillis();
        return users.values().stream()
                .filter(p -> (now - p.getLastHeartbeat()) < 60000)
                .collect(Collectors.toList());
    }

    public int getOnlineCount(String documentId) {
        return getOnlineUsers(documentId).size();
    }

    public void heartbeat(UUID userId, String documentId) {
        Map<UUID, PresenceDto> users = documentPresence.get(documentId);
        if (users != null && users.containsKey(userId)) {
            users.get(userId).setLastHeartbeat(System.currentTimeMillis());
        }
    }

    public void cleanupStaleUsers() {
        long now = System.currentTimeMillis();
        documentPresence.values().forEach(map -> {
            map.values().removeIf(p -> (now - p.getLastHeartbeat()) > 120000);
        });
    }
}
