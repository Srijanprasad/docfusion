package com.docfusion.collaboration.service;

import com.docfusion.collaboration.dto.CollaborationSessionDto;
import com.docfusion.collaboration.entity.CollaborationSession;
import com.docfusion.collaboration.repository.CollaborationSessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class CollaborationSessionService {

    private final CollaborationSessionRepository repository;

    public CollaborationSessionService(CollaborationSessionRepository repository) {
        this.repository = repository;
    }

    public CollaborationSessionDto createSession(UUID documentId, UUID ownerId, String title) {
        CollaborationSession session = new CollaborationSession();
        session.setDocumentId(documentId);
        session.setOwnerId(ownerId);
        session.setTitle(title);
        session.setStartedAt(Instant.now());
        session.setStatus(CollaborationSession.SessionStatus.ACTIVE);
        session = repository.save(session);
        return toDto(session);
    }

    public Optional<CollaborationSessionDto> getSession(UUID sessionId) {
        return repository.findById(sessionId).map(this::toDto);
    }

    public List<CollaborationSessionDto> getSessionsForDocument(UUID documentId) {
        return repository.findByDocumentIdOrderByStartedAtDesc(documentId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<CollaborationSessionDto> getSessionsByOwner(UUID ownerId) {
        return repository.findByOwnerIdOrderByStartedAtDesc(ownerId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public CollaborationSessionDto updateSession(UUID sessionId, String title, Boolean allowAnnotation,
                                                   Boolean allowComment, Boolean allowDrawing) {
        CollaborationSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found: " + sessionId));
        if (title != null) session.setTitle(title);
        if (allowAnnotation != null) session.setAllowAnnotation(allowAnnotation);
        if (allowComment != null) session.setAllowComment(allowComment);
        if (allowDrawing != null) session.setAllowDrawing(allowDrawing);
        session = repository.save(session);
        return toDto(session);
    }

    public void endSession(UUID sessionId) {
        CollaborationSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found: " + sessionId));
        session.setStatus(CollaborationSession.SessionStatus.ENDED);
        session.setEndedAt(Instant.now());
        repository.save(session);
    }

    public void pauseSession(UUID sessionId) {
        CollaborationSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found: " + sessionId));
        session.setStatus(CollaborationSession.SessionStatus.PAUSED);
        repository.save(session);
    }

    public void resumeSession(UUID sessionId) {
        CollaborationSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found: " + sessionId));
        session.setStatus(CollaborationSession.SessionStatus.ACTIVE);
        repository.save(session);
    }

    public void deleteSession(UUID sessionId) {
        repository.deleteById(sessionId);
    }

    public long getActiveSessionCount(UUID documentId) {
        return repository.countByDocumentIdAndStatus(documentId, CollaborationSession.SessionStatus.ACTIVE);
    }

    private CollaborationSessionDto toDto(CollaborationSession session) {
        CollaborationSessionDto dto = new CollaborationSessionDto();
        dto.setId(session.getId());
        dto.setDocumentId(session.getDocumentId());
        dto.setOwnerId(session.getOwnerId());
        dto.setTitle(session.getTitle());
        dto.setStatus(session.getStatus().name());
        dto.setStartedAt(session.getStartedAt());
        dto.setEndedAt(session.getEndedAt());
        dto.setAllowAnnotation(session.isAllowAnnotation());
        dto.setAllowComment(session.isAllowComment());
        dto.setAllowDrawing(session.isAllowDrawing());
        return dto;
    }
}
