package com.docfusion.highlight.service;

import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.highlight.model.HighlightDto;
import com.docfusion.highlight.model.HighlightDto.QuadPoint;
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
public class HighlightService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(HighlightService.class);

    private final Map<String, List<HighlightDto>> highlightStore = new ConcurrentHashMap<>();

    public List<HighlightDto> getHighlights(String documentId, Integer pageNumber) {
        List<HighlightDto> highlights = highlightStore.getOrDefault(documentId, List.of());
        if (pageNumber != null) {
            return highlights.stream()
                    .filter(h -> h.pageNumber() == pageNumber)
                    .collect(Collectors.toList());
        }
        return new ArrayList<>(highlights);
    }

    public HighlightDto getHighlight(String id) {
        UUID uuid = UUID.fromString(id);
        return highlightStore.values().stream()
                .flatMap(Collection::stream)
                .filter(h -> h.id().equals(uuid))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Highlight", "id", id));
    }

    @Transactional
    public HighlightDto createHighlight(HighlightDto highlight) {
        String docId = highlight.documentId();
        highlightStore.compute(docId, (key, existingList) -> {
            List<HighlightDto> list = existingList != null ? new ArrayList<>(existingList) : new ArrayList<>();
            HighlightDto newHighlight = HighlightDto.builder()
                    .id(UUID.randomUUID())
                    .documentId(highlight.documentId())
                    .userId(highlight.userId())
                    .pageNumber(highlight.pageNumber())
                    .color(highlight.color() != null ? highlight.color() : "#FFEB3B")
                    .opacity(highlight.opacity() != 0 ? highlight.opacity() : 0.4)
                    .type(highlight.type() != null ? highlight.type() : "HIGHLIGHT")
                    .quadPoints(highlight.quadPoints())
                    .note(highlight.note())
                    .noteContent(highlight.noteContent())
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();
            list.add(newHighlight);
            log.debug("Created highlight on page {} of document {}", highlight.pageNumber(), docId);
            return list;
        });
        return highlightStore.get(docId).get(highlightStore.get(docId).size() - 1);
    }

    @Transactional
    public HighlightDto updateHighlight(String id, HighlightDto update) {
        UUID uuid = UUID.fromString(id);
        String docId = update.documentId();

        highlightStore.computeIfPresent(docId, (key, list) -> {
            List<HighlightDto> updated = new ArrayList<>();
            for (HighlightDto h : list) {
                if (h.id().equals(uuid)) {
                    HighlightDto modified = HighlightDto.builder()
                            .id(h.id())
                            .documentId(h.documentId())
                            .userId(update.userId() != null ? update.userId() : h.userId())
                            .pageNumber(update.pageNumber() != 0 ? update.pageNumber() : h.pageNumber())
                            .color(update.color() != null ? update.color() : h.color())
                            .opacity(update.opacity() != 0 ? update.opacity() : h.opacity())
                            .type(update.type() != null ? update.type() : h.type())
                            .quadPoints(update.quadPoints() != null ? update.quadPoints() : h.quadPoints())
                            .note(update.note() != null ? update.note() : h.note())
                            .noteContent(update.noteContent() != null ? update.noteContent() : h.noteContent())
                            .createdAt(h.createdAt())
                            .updatedAt(Instant.now())
                            .build();
                    updated.add(modified);
                } else {
                    updated.add(h);
                }
            }
            return updated;
        });
        return getHighlight(id);
    }

    @Transactional
    public void deleteHighlight(String id) {
        UUID uuid = UUID.fromString(id);
        highlightStore.forEach((docId, list) -> {
            List<HighlightDto> filtered = list.stream()
                    .filter(h -> !h.id().equals(uuid))
                    .collect(Collectors.toList());
            if (filtered.size() != list.size()) {
                highlightStore.put(docId, filtered);
                log.debug("Deleted highlight: {}", uuid);
            }
        });
    }

    @Transactional
    public void deleteHighlightsForDocument(String documentId) {
        highlightStore.remove(documentId);
    }

    public long getHighlightCount(String documentId) {
        return highlightStore.getOrDefault(documentId, List.of()).size();
    }
}
