package com.docfusion.comment.service;

import com.docfusion.comment.model.CommentDto;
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
public class CommentService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(CommentService.class);

    private final Map<String, List<CommentDto>> commentStore = new ConcurrentHashMap<>();

    public List<CommentDto> getComments(String documentId, Integer pageNumber) {
        List<CommentDto> all = new ArrayList<>(commentStore.getOrDefault(documentId, List.of()));
        if (pageNumber != null) {
            all = all.stream()
                    .filter(c -> c.pageNumber() == pageNumber)
                    .collect(Collectors.toList());
        }
        return buildThreadHierarchy(all);
    }

    public CommentDto getComment(String id) {
        UUID uuid = UUID.fromString(id);
        return commentStore.values().stream()
                .flatMap(Collection::stream)
                .filter(c -> c.id().equals(uuid))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Comment not found: " + id));
    }

    @Transactional
    public CommentDto createComment(CommentDto comment) {
        String docId = comment.documentId();
        commentStore.compute(docId, (key, list) -> {
            List<CommentDto> existing = list != null ? new ArrayList<>(list) : new ArrayList<>();
            CommentDto newComment = CommentDto.builder()
                    .documentId(comment.documentId())
                    .userId(comment.userId())
                    .authorName(comment.authorName())
                    .pageNumber(comment.pageNumber())
                    .content(comment.content())
                    .parentId(comment.parentId())
                    .status("ACTIVE")
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();
            existing.add(newComment);
            return existing;
        });
        return commentStore.get(docId).get(commentStore.get(docId).size() - 1);
    }

    @Transactional
    public CommentDto updateComment(String id, CommentDto update) {
        UUID uuid = UUID.fromString(id);
        commentStore.forEach((docId, list) -> {
            for (int i = 0; i < list.size(); i++) {
                if (list.get(i).id().equals(uuid)) {
                    CommentDto updated = CommentDto.builder()
                            .id(list.get(i).id())
                            .documentId(list.get(i).documentId())
                            .userId(update.userId() != null ? update.userId() : list.get(i).userId())
                            .authorName(update.authorName() != null ? update.authorName() : list.get(i).authorName())
                            .pageNumber(list.get(i).pageNumber())
                            .content(update.content() != null ? update.content() : list.get(i).content())
                            .status(update.status() != null ? update.status() : list.get(i).status())
                            .parentId(list.get(i).parentId())
                            .resolved(update.resolved())
                            .createdAt(list.get(i).createdAt())
                            .updatedAt(Instant.now())
                            .build();
                    list.set(i, updated);
                }
            }
        });
        return getComment(id);
    }

    @Transactional
    public void deleteComment(String id) {
        UUID uuid = UUID.fromString(id);
        commentStore.forEach((docId, list) -> {
            List<CommentDto> filtered = list.stream()
                    .filter(c -> !c.id().equals(uuid))
                    .collect(Collectors.toList());
            commentStore.put(docId, filtered);
        });
    }

    public long getCommentCount(String documentId) {
        return commentStore.getOrDefault(documentId, List.of()).size();
    }

    private List<CommentDto> buildThreadHierarchy(List<CommentDto> comments) {
        Map<String, List<CommentDto>> repliesMap = comments.stream()
                .filter(c -> c.parentId() != null && !c.parentId().isEmpty())
                .collect(Collectors.groupingBy(CommentDto::parentId));

        return comments.stream()
                .filter(c -> c.parentId() == null || c.parentId().isEmpty())
                .map(c -> new CommentDto(
                        c.id(), c.documentId(), c.userId(), c.authorName(),
                        c.pageNumber(), c.content(), c.status(),
                        repliesMap.getOrDefault(c.id().toString(), List.of()),
                        null, c.resolved(), c.createdAt(), c.updatedAt()))
                .collect(Collectors.toList());
    }
}
