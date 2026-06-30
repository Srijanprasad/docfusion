package com.docfusion.comment.service;

import com.docfusion.comment.model.CommentDto;
import com.docfusion.entity.CommentEntity;
import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class CommentService {

    private static final Logger log = LoggerFactory.getLogger(CommentService.class);
    private static final Pattern MENTION_PATTERN = Pattern.compile("@(\\w+)");

    private final CommentRepository commentRepository;

    public List<CommentDto> getComments(String documentId, Integer pageNumber) {
        List<CommentEntity> entities;
        if (pageNumber != null) {
            entities = commentRepository.findByDocumentIdAndPageNumber(documentId, pageNumber);
        } else {
            entities = commentRepository.findByDocumentId(documentId);
        }
        List<CommentDto> dtos = entities.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return buildThreadHierarchy(dtos);
    }

    public List<CommentDto> getSortedComments(String documentId, String sortBy) {
        List<CommentEntity> entities = commentRepository.findByDocumentId(documentId);
        List<CommentDto> dtos = entities.stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        Comparator<CommentDto> comparator = switch (sortBy != null ? sortBy : "date") {
            case "page" -> Comparator.comparingInt(CommentDto::pageNumber)
                    .thenComparing(Comparator.comparing(CommentDto::createdAt).reversed());
            case "status" -> Comparator.comparing(CommentDto::status)
                    .thenComparing(Comparator.comparing(CommentDto::createdAt).reversed());
            default -> Comparator.comparing(CommentDto::createdAt).reversed();
        };

        dtos.sort(comparator);
        return buildThreadHierarchy(dtos);
    }

    public CommentDto getComment(String id) {
        CommentEntity entity = commentRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));
        return toDto(entity);
    }

    @Transactional
    public CommentDto createComment(CommentDto comment) {
        CommentEntity entity = toEntity(comment);
        List<String> mentions = extractMentions(comment.content());
        if (!mentions.isEmpty()) {
            log.info("Comment mentions users: {}", mentions);
        }
        entity.setStatus("ACTIVE");
        entity = commentRepository.save(entity);
        log.debug("Created comment on page {} of document {}",
                comment.pageNumber(), comment.documentId());
        return toDto(entity);
    }

    @Transactional
    public CommentDto updateComment(String id, CommentDto update) {
        CommentEntity entity = commentRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));

        if (update.content() != null) entity.setContent(update.content());
        if (update.status() != null) entity.setStatus(update.status());

        entity = commentRepository.save(entity);
        log.debug("Updated comment: {}", id);
        return toDto(entity);
    }

    @Transactional
    public void deleteComment(String id) {
        CommentEntity entity = commentRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));
        commentRepository.delete(entity);
        log.debug("Deleted comment: {}", id);
    }

    public long getCommentCount(String documentId) {
        return commentRepository.countByDocumentId(documentId);
    }

    @Transactional
    public CommentDto addReply(String parentId, CommentDto reply) {
        CommentEntity parent = commentRepository.findById(UUID.fromString(parentId))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", parentId));

        CommentEntity replyEntity = toEntity(reply);
        replyEntity.setParentId(parentId);
        replyEntity.setDocumentId(parent.getDocumentId());
        replyEntity.setPageNumber(parent.getPageNumber());
        replyEntity.setStatus("ACTIVE");
        replyEntity = commentRepository.save(replyEntity);
        log.debug("Added reply to comment: {}", parentId);
        return toDto(replyEntity);
    }

    @Transactional
    public CommentDto resolveComment(String id) {
        CommentEntity entity = commentRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));
        entity.setStatus("RESOLVED");
        entity.setResolvedAt(Instant.now());
        entity = commentRepository.save(entity);
        log.info("Resolved comment: {}", id);
        return toDto(entity);
    }

    @Transactional
    public CommentDto reopenComment(String id) {
        CommentEntity entity = commentRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));
        entity.setStatus("ACTIVE");
        entity.setResolvedAt(null);
        entity = commentRepository.save(entity);
        log.info("Reopened comment: {}", id);
        return toDto(entity);
    }

    public List<CommentDto> searchComments(String documentId, String query) {
        return commentRepository.findByDocumentId(documentId).stream()
                .filter(c -> c.getContent() != null &&
                        c.getContent().toLowerCase().contains(query.toLowerCase()))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<CommentDto> getCommentsByStatus(String documentId, String status) {
        return commentRepository.findByDocumentId(documentId).stream()
                .filter(c -> status.equalsIgnoreCase(c.getStatus()))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentDto addAttachment(String id, String attachmentUrl) {
        CommentEntity entity = commentRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));
        String existing = entity.getContent();
        entity.setContent((existing != null ? existing + "\n" : "") +
                "[Attachment: " + attachmentUrl + "]");
        entity = commentRepository.save(entity);
        log.debug("Added attachment to comment: {}", id);
        return toDto(entity);
    }

    public Map<Integer, Long> getCommentCountsByPage(String documentId) {
        return commentRepository.findByDocumentId(documentId).stream()
                .collect(Collectors.groupingBy(
                        c -> c.getPageNumber() != null ? c.getPageNumber() : 0,
                        Collectors.counting()));
    }

    private List<String> extractMentions(String content) {
        if (content == null) return List.of();
        Matcher matcher = MENTION_PATTERN.matcher(content);
        List<String> mentions = new ArrayList<>();
        while (matcher.find()) {
            mentions.add(matcher.group(1));
        }
        return mentions;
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

    private CommentDto toDto(CommentEntity entity) {
        boolean resolved = "RESOLVED".equalsIgnoreCase(entity.getStatus());
        return CommentDto.builder()
                .id(entity.getId())
                .documentId(entity.getDocumentId())
                .userId(entity.getCreatedBy() != null ? entity.getCreatedBy().toString() : null)
                .authorName(entity.getAuthor())
                .pageNumber(entity.getPageNumber() != null ? entity.getPageNumber() : 0)
                .content(entity.getContent())
                .status(entity.getStatus() != null ? entity.getStatus() : "ACTIVE")
                .parentId(entity.getParentId())
                .resolved(resolved)
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    private CommentEntity toEntity(CommentDto dto) {
        CommentEntity entity = new CommentEntity();
        entity.setDocumentId(dto.documentId());
        entity.setPageNumber(dto.pageNumber());
        entity.setAuthor(dto.authorName());
        entity.setContent(dto.content());
        entity.setParentId(dto.parentId());
        entity.setStatus(dto.status() != null ? dto.status() : "ACTIVE");
        return entity;
    }
}
