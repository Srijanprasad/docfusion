package com.docfusion.collaboration.service;

import com.docfusion.collaboration.dto.ActivityDto;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class ActivityService {

    private final SimpMessagingTemplate messagingTemplate;
    private final Map<String, List<ActivityDto>> documentActivities = new ConcurrentHashMap<>();
    private static final int MAX_ACTIVITIES_PER_DOCUMENT = 200;

    public ActivityService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public ActivityDto recordActivity(UUID documentId, UUID userId, String username,
                                       String displayName, String activityType,
                                       String description, String targetType, UUID targetId) {
        ActivityDto activity = new ActivityDto();
        activity.setId(UUID.randomUUID());
        activity.setDocumentId(documentId);
        activity.setUserId(userId);
        activity.setUsername(username);
        activity.setDisplayName(displayName);
        activity.setActivityType(activityType);
        activity.setDescription(description);
        activity.setTargetType(targetType);
        activity.setTargetId(targetId);
        activity.setTimestamp(Instant.now());

        String docKey = documentId.toString();
        documentActivities.computeIfAbsent(docKey, k -> Collections.synchronizedList(new ArrayList<>()));
        List<ActivityDto> activities = documentActivities.get(docKey);
        activities.add(activity);
        if (activities.size() > MAX_ACTIVITIES_PER_DOCUMENT) {
            activities.remove(0);
        }

        messagingTemplate.convertAndSend(
                "/topic/documents/" + documentId + "/activities", activity);
        return activity;
    }

    public List<ActivityDto> getRecentActivities(UUID documentId, int limit) {
        List<ActivityDto> activities = documentActivities.get(documentId.toString());
        if (activities == null) return List.of();
        return activities.stream()
                .sorted(Comparator.comparing(ActivityDto::getTimestamp).reversed())
                .limit(limit)
                .collect(Collectors.toList());
    }

    public void clearActivities(UUID documentId) {
        documentActivities.remove(documentId.toString());
    }
}
