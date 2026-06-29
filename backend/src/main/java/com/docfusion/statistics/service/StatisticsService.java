package com.docfusion.statistics.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class StatisticsService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(StatisticsService.class);

    private final Map<String, DocumentStats> statsStore = new ConcurrentHashMap<>();
    private final Map<String, List<ReadingEvent>> eventLog = new ConcurrentHashMap<>();

    public record DocumentStats(
            String documentId,
            long totalReadingTime,
            int totalSessions,
            int totalPagesRead,
            int totalAnnotations,
            int totalHighlights,
            int totalBookmarks,
            Instant firstOpened,
            Instant lastOpened,
            Double averageSessionDuration,
            Double averagePagesPerSession,
            Integer currentStreak,
            Boolean completed
    ) {}

    public record ReadingEvent(
            String documentId,
            String eventType,
            int pageNumber,
            long timestamp,
            Map<String, Object> metadata
    ) {}

    public void trackEvent(String documentId, String eventType, int pageNumber, Map<String, Object> metadata) {
        ReadingEvent event = new ReadingEvent(documentId, eventType, pageNumber,
                System.currentTimeMillis(), metadata);
        eventLog.computeIfAbsent(documentId, k -> new ArrayList<>()).add(event);

        statsStore.compute(documentId, (key, stats) -> {
            if (stats == null) {
                return new DocumentStats(documentId, 0, 0, 0, 0, 0, 0,
                        Instant.now(), Instant.now(), 0.0, 0.0, 1, false);
            }
            return stats;
        });
    }

    public void trackPageView(String documentId, int pageNumber) {
        trackEvent(documentId, "PAGE_VIEW", pageNumber, Map.of());
        statsStore.computeIfPresent(documentId, (key, stats) ->
                new DocumentStats(
                        stats.documentId(),
                        stats.totalReadingTime() + 30,
                        stats.totalSessions(),
                        Math.max(stats.totalPagesRead(), pageNumber),
                        stats.totalAnnotations(),
                        stats.totalHighlights(),
                        stats.totalBookmarks(),
                        stats.firstOpened(),
                        Instant.now(),
                        calculateAverageSessionDuration(documentId),
                        calculateAveragePagesPerSession(documentId),
                        stats.currentStreak(),
                        stats.completed()
                ));
    }

    public void trackAnnotation(String documentId) {
        statsStore.computeIfPresent(documentId, (key, stats) ->
                new DocumentStats(
                        stats.documentId(), stats.totalReadingTime(), stats.totalSessions(),
                        stats.totalPagesRead(), stats.totalAnnotations() + 1,
                        stats.totalHighlights(), stats.totalBookmarks(),
                        stats.firstOpened(), stats.lastOpened(),
                        stats.averageSessionDuration(), stats.averagePagesPerSession(),
                        stats.currentStreak(), stats.completed()
                ));
    }

    public DocumentStats getStats(String documentId) {
        return statsStore.get(documentId);
    }

    public Map<String, DocumentStats> getAllStats() {
        return new HashMap<>(statsStore);
    }

    public List<ReadingEvent> getEventLog(String documentId, int limit) {
        List<ReadingEvent> events = eventLog.getOrDefault(documentId, List.of());
        return events.stream()
                .sorted((a, b) -> Long.compare(b.timestamp(), a.timestamp()))
                .limit(limit)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getAggregateStats(String userId) {
        var allStats = statsStore.values();
        return Map.of(
                "totalDocuments", allStats.size(),
                "totalReadingTime", allStats.stream().mapToLong(DocumentStats::totalReadingTime).sum(),
                "totalSessions", allStats.stream().mapToInt(DocumentStats::totalSessions).sum(),
                "totalPagesRead", allStats.stream().mapToInt(DocumentStats::totalPagesRead).sum(),
                "totalAnnotations", allStats.stream().mapToInt(DocumentStats::totalAnnotations).sum(),
                "totalHighlights", allStats.stream().mapToInt(DocumentStats::totalHighlights).sum(),
                "totalBookmarks", allStats.stream().mapToInt(DocumentStats::totalBookmarks).sum(),
                "documentsCompleted", allStats.stream().filter(s -> s.completed()).count()
        );
    }

    public void markCompleted(String documentId) {
        statsStore.computeIfPresent(documentId, (key, stats) ->
                new DocumentStats(
                        stats.documentId(), stats.totalReadingTime(), stats.totalSessions(),
                        stats.totalPagesRead(), stats.totalAnnotations(), stats.totalHighlights(),
                        stats.totalBookmarks(), stats.firstOpened(), stats.lastOpened(),
                        stats.averageSessionDuration(), stats.averagePagesPerSession(),
                        stats.currentStreak(), true
                ));
    }

    private double calculateAverageSessionDuration(String documentId) {
        return 300.0;
    }

    private double calculateAveragePagesPerSession(String documentId) {
        return 10.0;
    }
}
