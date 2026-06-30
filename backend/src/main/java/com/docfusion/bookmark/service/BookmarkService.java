package com.docfusion.bookmark.service;

import com.docfusion.bookmark.model.BookmarkDto;
import com.docfusion.entity.Bookmark;
import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.repository.BookmarkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class BookmarkService {

    private static final Logger log = LoggerFactory.getLogger(BookmarkService.class);

    private final BookmarkRepository bookmarkRepository;

    public List<BookmarkDto> getBookmarks(String documentId) {
        return bookmarkRepository.findByDocumentId(documentId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public BookmarkDto getBookmark(String id) {
        Bookmark bookmark = bookmarkRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark", "id", id));
        return toDto(bookmark);
    }

    @Transactional
    public BookmarkDto createBookmark(BookmarkDto bookmark) {
        Bookmark entity = toEntity(bookmark);
        if (entity.getSortOrder() == null) {
            entity.setSortOrder((int) bookmarkRepository.countByDocumentId(bookmark.documentId()) + 1);
        }
        entity = bookmarkRepository.save(entity);
        log.info("Created bookmark '{}' on page {} of document {}",
                bookmark.title(), bookmark.pageNumber(), bookmark.documentId());
        return toDto(entity);
    }

    @Transactional
    public BookmarkDto updateBookmark(String id, BookmarkDto update) {
        Bookmark existing = bookmarkRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark", "id", id));

        if (update.title() != null) existing.setTitle(update.title());
        if (update.pageNumber() != 0) existing.setPageNumber(update.pageNumber());
        if (update.zoomLevel() != 0) existing.setZoomLevel(update.zoomLevel());
        if (update.color() != null) existing.setColor(update.color());
        if (update.category() != null) existing.setCategory(update.category());
        if (update.description() != null) existing.setDescription(update.description());
        existing.setPinned(update.pinned());

        existing = bookmarkRepository.save(existing);
        log.info("Updated bookmark: {}", id);
        return toDto(existing);
    }

    @Transactional
    public void deleteBookmark(String id) {
        if (!bookmarkRepository.existsById(UUID.fromString(id))) {
            throw new ResourceNotFoundException("Bookmark", "id", id);
        }
        bookmarkRepository.deleteById(UUID.fromString(id));
        log.info("Deleted bookmark: {}", id);
    }

    @Transactional
    public void deleteBookmarksForDocument(String documentId) {
        bookmarkRepository.deleteByDocumentId(documentId);
    }

    public List<BookmarkDto> getPinnedBookmarks(String userId) {
        return bookmarkRepository.findByUserIdAndPinnedTrue(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public long getBookmarkCount(String documentId) {
        return bookmarkRepository.countByDocumentId(documentId);
    }

    @Transactional
    public BookmarkDto createFolder(String userId, String documentId, String folderName) {
        Bookmark folder = new Bookmark();
        folder.setUserId(userId);
        folder.setDocumentId(documentId);
        folder.setTitle(folderName);
        folder.setPageNumber(0);
        folder.setPinned(false);
        folder.setCategory("folder");
        folder.setSortOrder((int) bookmarkRepository.countByDocumentId(documentId) + 1);
        folder = bookmarkRepository.save(folder);
        log.info("Created bookmark folder '{}' for user {}", folderName, userId);
        return toDto(folder);
    }

    @Transactional
    public BookmarkDto renameBookmark(String id, String newTitle) {
        Bookmark existing = bookmarkRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark", "id", id));
        existing.setTitle(newTitle);
        existing = bookmarkRepository.save(existing);
        log.info("Renamed bookmark {} to '{}'", id, newTitle);
        return toDto(existing);
    }

    @Transactional
    public void moveBookmark(String id, String targetFolderId) {
        Bookmark existing = bookmarkRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark", "id", id));
        existing.setFolderId(targetFolderId);
        bookmarkRepository.save(existing);
        log.info("Moved bookmark {} to folder {}", id, targetFolderId);
    }

    @Transactional
    public void reorderBookmarks(List<String> bookmarkIds) {
        for (int i = 0; i < bookmarkIds.size(); i++) {
            Bookmark bm = bookmarkRepository.findById(UUID.fromString(bookmarkIds.get(i)))
                    .orElse(null);
            if (bm != null) {
                bm.setSortOrder(i);
                bookmarkRepository.save(bm);
            }
        }
        log.info("Reordered {} bookmarks", bookmarkIds.size());
    }

    public List<BookmarkDto> getBookmarksByFolder(String userId, String folderId) {
        return bookmarkRepository.findByUserIdAndFolderId(userId, folderId).stream()
                .sorted(Comparator.comparing(Bookmark::getSortOrder, Comparator.nullsLast(Comparator.naturalOrder())))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<BookmarkDto> getFavoriteBookmarks(String userId) {
        return bookmarkRepository.findByUserIdAndPinnedTrue(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<BookmarkDto> searchBookmarks(String userId, String query) {
        return bookmarkRepository.findByUserId(userId, org.springframework.data.domain.Pageable.unpaged())
                .stream()
                .filter(b -> b.getTitle() != null && b.getTitle().toLowerCase().contains(query.toLowerCase()))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookmarkDto toggleFavorite(String id) {
        Bookmark existing = bookmarkRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark", "id", id));
        existing.setPinned(!existing.isPinned());
        existing = bookmarkRepository.save(existing);
        log.info("Toggled favorite for bookmark {} to {}", id, existing.isPinned());
        return toDto(existing);
    }

    @Transactional
    public BookmarkDto setBookmarkColor(String id, String color) {
        Bookmark existing = bookmarkRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark", "id", id));
        existing.setColor(color);
        existing = bookmarkRepository.save(existing);
        log.info("Set color for bookmark {} to {}", id, color);
        return toDto(existing);
    }

    private BookmarkDto toDto(Bookmark entity) {
        return BookmarkDto.builder()
                .id(entity.getId())
                .documentId(entity.getDocumentId())
                .userId(entity.getUserId())
                .title(entity.getTitle())
                .pageNumber(entity.getPageNumber() != null ? entity.getPageNumber() : 0)
                .zoomLevel(entity.getZoomLevel() != null ? entity.getZoomLevel() : 1.0)
                .color(entity.getColor() != null ? entity.getColor() : "#4285F4")
                .category(entity.getCategory())
                .description(entity.getDescription())
                .pinned(entity.isPinned())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    private Bookmark toEntity(BookmarkDto dto) {
        Bookmark entity = new Bookmark();
        entity.setDocumentId(dto.documentId());
        entity.setUserId(dto.userId());
        entity.setTitle(dto.title());
        entity.setPageNumber(dto.pageNumber());
        entity.setZoomLevel(dto.zoomLevel() != 0 ? dto.zoomLevel() : 1.0);
        entity.setColor(dto.color() != null ? dto.color() : "#4285F4");
        entity.setCategory(dto.category());
        entity.setDescription(dto.description());
        entity.setPinned(dto.pinned());
        return entity;
    }
}
