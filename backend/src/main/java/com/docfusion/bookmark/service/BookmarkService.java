package com.docfusion.bookmark.service;

import com.docfusion.bookmark.model.BookmarkDto;
import com.docfusion.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class BookmarkService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(BookmarkService.class);

    private final Map<String, List<BookmarkDto>> bookmarkStore = new ConcurrentHashMap<>();

    public List<BookmarkDto> getBookmarks(String documentId) {
        return new ArrayList<>(bookmarkStore.getOrDefault(documentId, List.of()));
    }

    public BookmarkDto getBookmark(String id) {
        UUID uuid = UUID.fromString(id);
        return bookmarkStore.values().stream()
                .flatMap(Collection::stream)
                .filter(b -> b.id().equals(uuid))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark", "id", id));
    }

    @Transactional
    public BookmarkDto createBookmark(BookmarkDto bookmark) {
        String docId = bookmark.documentId();
        bookmarkStore.compute(docId, (key, list) -> {
            List<BookmarkDto> existing = list != null ? new ArrayList<>(list) : new ArrayList<>();
            BookmarkDto newBookmark = BookmarkDto.builder()
                    .id(UUID.randomUUID())
                    .documentId(bookmark.documentId())
                    .userId(bookmark.userId())
                    .title(bookmark.title())
                    .pageNumber(bookmark.pageNumber())
                    .zoomLevel(bookmark.zoomLevel())
                    .color(bookmark.color() != null ? bookmark.color() : "#4285F4")
                    .category(bookmark.category())
                    .description(bookmark.description())
                    .pinned(bookmark.pinned())
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();
            existing.add(newBookmark);
            log.info("Created bookmark '{}' on page {} of document {}",
                    bookmark.title(), bookmark.pageNumber(), docId);
            return existing;
        });
        List<BookmarkDto> bookmarks = bookmarkStore.get(docId);
        return bookmarks.get(bookmarks.size() - 1);
    }

    @Transactional
    public BookmarkDto updateBookmark(String id, BookmarkDto update) {
        UUID uuid = UUID.fromString(id);
        String docId = update.documentId();

        bookmarkStore.computeIfPresent(docId, (key, list) -> {
            List<BookmarkDto> updated = new ArrayList<>();
            for (BookmarkDto b : list) {
                if (b.id().equals(uuid)) {
                    BookmarkDto modified = BookmarkDto.builder()
                            .id(b.id())
                            .documentId(b.documentId())
                            .userId(update.userId() != null ? update.userId() : b.userId())
                            .title(update.title() != null ? update.title() : b.title())
                            .pageNumber(update.pageNumber() != 0 ? update.pageNumber() : b.pageNumber())
                            .zoomLevel(update.zoomLevel() != 0 ? update.zoomLevel() : b.zoomLevel())
                            .color(update.color() != null ? update.color() : b.color())
                            .category(update.category() != null ? update.category() : b.category())
                            .description(update.description() != null ? update.description() : b.description())
                            .pinned(update.pinned())
                            .createdAt(b.createdAt())
                            .updatedAt(Instant.now())
                            .build();
                    updated.add(modified);
                } else {
                    updated.add(b);
                }
            }
            return updated;
        });
        return getHighlight(id);
    }

    private BookmarkDto getHighlight(String id) {
        return getBookmark(id);
    }

    @Transactional
    public void deleteBookmark(String id) {
        UUID uuid = UUID.fromString(id);
        bookmarkStore.forEach((docId, list) -> {
            List<BookmarkDto> filtered = list.stream()
                    .filter(b -> !b.id().equals(uuid))
                    .collect(Collectors.toList());
            if (filtered.size() != list.size()) {
                bookmarkStore.put(docId, filtered);
                log.info("Deleted bookmark: {}", uuid);
            }
        });
    }

    @Transactional
    public void deleteBookmarksForDocument(String documentId) {
        bookmarkStore.remove(documentId);
    }

    public List<BookmarkDto> getPinnedBookmarks(String userId) {
        return bookmarkStore.values().stream()
                .flatMap(Collection::stream)
                .filter(b -> b.userId().equals(userId) && b.pinned())
                .collect(Collectors.toList());
    }

    public long getBookmarkCount(String documentId) {
        return bookmarkStore.getOrDefault(documentId, List.of()).size();
    }
}
