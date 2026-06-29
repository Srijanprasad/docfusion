package com.docfusion.collaboration.repository;

import com.docfusion.collaboration.entity.CollaborationSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CollaborationSessionRepository extends JpaRepository<CollaborationSession, UUID> {
    List<CollaborationSession> findByDocumentIdOrderByStartedAtDesc(UUID documentId);
    List<CollaborationSession> findByOwnerIdOrderByStartedAtDesc(UUID ownerId);
    List<CollaborationSession> findByDocumentIdAndStatus(UUID documentId, CollaborationSession.SessionStatus status);
    long countByDocumentIdAndStatus(UUID documentId, CollaborationSession.SessionStatus status);
}
