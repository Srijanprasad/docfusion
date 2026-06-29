package com.docfusion.repository;

import com.docfusion.entity.ReadingSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReadingSessionRepository extends JpaRepository<ReadingSession, UUID> {

    @Query("SELECT rs FROM ReadingSession rs WHERE rs.userId = :userId AND rs.documentId = :documentId AND rs.active = true ORDER BY rs.startedAt DESC")
    Optional<ReadingSession> findLatestActiveSession(@Param("userId") String userId, @Param("documentId") String documentId);

    @Query("SELECT rs FROM ReadingSession rs WHERE rs.userId = :userId AND rs.documentId = :documentId ORDER BY rs.startedAt DESC")
    Optional<ReadingSession> findLatestSession(@Param("userId") String userId, @Param("documentId") String documentId);

    long countByUserIdAndDocumentId(String userId, String documentId);
}
