package com.docfusion.viewer.engine;

import com.docfusion.annotation.model.AnnotationDto;
import com.docfusion.bookmark.model.BookmarkDto;
import com.docfusion.entity.NavigationHistoryEntity;
import com.docfusion.navigation.model.NavigationHistoryDto;
import com.docfusion.repository.NavigationHistoryRepository;
import com.docfusion.search.model.SearchResultDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NavigationEngine {

    private final NavigationHistoryRepository navigationHistoryRepository;
    private final Map<String, Deque<NavigationEntry>> backStacks = new ConcurrentHashMap<>();
    private final Map<String, Deque<NavigationEntry>> forwardStacks = new ConcurrentHashMap<>();

    private static final int MAX_HISTORY_SIZE = 100;

    public record NavigationEntry(
            int pageNumber,
            double zoom,
            double scrollX,
            double scrollY,
            Instant timestamp
    ) {}

    public void navigateTo(String documentId, String userId, int pageNumber) {
        NavigationEntry currentEntry = getCurrentEntry(documentId);
        if (currentEntry != null) {
            pushBack(documentId, currentEntry);
        }
        forwardStacks.remove(documentId);
        saveNavigationHistory(documentId, userId, pageNumber, 1.0, 0.0, 0.0);
        log.debug("Navigated to page {} in document {}", pageNumber, documentId);
    }

    public Optional<NavigationEntry> goBack(String documentId) {
        Deque<NavigationEntry> backStack = backStacks.get(documentId);
        if (backStack == null || backStack.isEmpty()) {
            return Optional.empty();
        }

        NavigationEntry currentEntry = getCurrentEntry(documentId);
        NavigationEntry target = backStack.pop();
        if (currentEntry != null) {
            pushForward(documentId, currentEntry);
        }
        log.debug("Navigated back to page {} in document {}", target.pageNumber(), documentId);
        return Optional.of(target);
    }

    public Optional<NavigationEntry> goForward(String documentId) {
        Deque<NavigationEntry> forwardStack = forwardStacks.get(documentId);
        if (forwardStack == null || forwardStack.isEmpty()) {
            return Optional.empty();
        }

        NavigationEntry currentEntry = getCurrentEntry(documentId);
        NavigationEntry target = forwardStack.pop();
        if (currentEntry != null) {
            pushBack(documentId, currentEntry);
        }
        log.debug("Navigated forward to page {} in document {}", target.pageNumber(), documentId);
        return Optional.of(target);
    }

    public boolean hasBack(String documentId) {
        Deque<NavigationEntry> backStack = backStacks.get(documentId);
        return backStack != null && !backStack.isEmpty();
    }

    public boolean hasForward(String documentId) {
        Deque<NavigationEntry> forwardStack = forwardStacks.get(documentId);
        return forwardStack != null && !forwardStack.isEmpty();
    }

    public void jumpToBookmark(String documentId, BookmarkDto bookmark) {
        if (bookmark == null) return;
        navigateTo(documentId, bookmark.userId(), bookmark.pageNumber());
        log.debug("Jumped to bookmark '{}' on page {}", bookmark.title(), bookmark.pageNumber());
    }

    public void jumpToAnnotation(String documentId, AnnotationDto annotation) {
        if (annotation == null) return;
        navigateTo(documentId, annotation.userId(), annotation.pageNumber());
        log.debug("Jumped to annotation on page {}", annotation.pageNumber());
    }

    public void jumpToSearchResult(String documentId, SearchResultDto.SearchMatch match) {
        if (match == null) return;
        navigateTo(documentId, null, match.pageNumber());
        log.debug("Jumped to search result on page {}", match.pageNumber());
    }

    public void saveNavigationHistory(String documentId, String userId, int pageNumber,
                                       double zoom, double scrollX, double scrollY) {
        try {
            NavigationHistoryEntity entity = new NavigationHistoryEntity();
            entity.setDocumentId(documentId);
            entity.setUserId(userId);
            entity.setPageNumber(pageNumber);
            entity.setZoomLevel(zoom);
            entity.setScrollPositionX(scrollX);
            entity.setScrollPositionY(scrollY);
            entity.setVisitedAt(Instant.now());
            navigationHistoryRepository.save(entity);
        } catch (Exception e) {
            log.warn("Failed to save navigation history: {}", e.getMessage());
        }
    }

    public List<NavigationHistoryDto> getRecentLocations(String documentId, String userId, int limit) {
        try {
            List<NavigationHistoryEntity> entities =
                    navigationHistoryRepository.findByDocumentIdAndUserIdOrderByVisitedAtDesc(documentId, userId);
            return entities.stream()
                    .limit(Math.max(1, limit))
                    .map(this::toDto)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("Failed to retrieve navigation history: {}", e.getMessage());
            return List.of();
        }
    }

    public void clearHistory(String documentId) {
        backStacks.remove(documentId);
        forwardStacks.remove(documentId);
        try {
            navigationHistoryRepository.deleteByDocumentId(documentId);
        } catch (Exception e) {
            log.warn("Failed to clear navigation history from database: {}", e.getMessage());
        }
        log.debug("Navigation history cleared for document {}", documentId);
    }

    private void pushBack(String documentId, NavigationEntry entry) {
        backStacks.computeIfAbsent(documentId, k -> new ArrayDeque<>());
        Deque<NavigationEntry> stack = backStacks.get(documentId);
        if (stack.size() >= MAX_HISTORY_SIZE) {
            stack.removeLast();
        }
        stack.push(entry);
    }

    private void pushForward(String documentId, NavigationEntry entry) {
        forwardStacks.computeIfAbsent(documentId, k -> new ArrayDeque<>());
        Deque<NavigationEntry> stack = forwardStacks.get(documentId);
        if (stack.size() >= MAX_HISTORY_SIZE) {
            stack.removeLast();
        }
        stack.push(entry);
    }

    private NavigationEntry getCurrentEntry(String documentId) {
        Deque<NavigationEntry> backStack = backStacks.get(documentId);
        if (backStack != null && !backStack.isEmpty()) {
            return backStack.peek();
        }
        return null;
    }

    private NavigationHistoryDto toDto(NavigationHistoryEntity entity) {
        return NavigationHistoryDto.builder()
                .id(entity.getId())
                .documentId(entity.getDocumentId())
                .userId(entity.getUserId())
                .pageNumber(entity.getPageNumber())
                .zoomLevel(entity.getZoomLevel() != null ? entity.getZoomLevel() : 1.0)
                .scrollPositionX(entity.getScrollPositionX() != null ? entity.getScrollPositionX() : 0.0)
                .scrollPositionY(entity.getScrollPositionY() != null ? entity.getScrollPositionY() : 0.0)
                .visitedAt(entity.getVisitedAt() != null ? entity.getVisitedAt() : Instant.now())
                .build();
    }
}
