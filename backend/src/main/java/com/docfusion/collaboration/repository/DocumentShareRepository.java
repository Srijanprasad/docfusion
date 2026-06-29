package com.docfusion.collaboration.repository;

import com.docfusion.collaboration.entity.DocumentShare;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DocumentShareRepository extends JpaRepository<DocumentShare, UUID> {
    List<DocumentShare> findBySharedWithOrderByCreatedAtDesc(UUID sharedWith);
    List<DocumentShare> findByDocumentIdOrderByCreatedAtDesc(UUID documentId);
    List<DocumentShare> findBySharedByOrderByCreatedAtDesc(UUID sharedBy);
    List<DocumentShare> findByDocumentIdAndSharedWith(UUID documentId, UUID sharedWith);
    long countByDocumentIdAndStatus(UUID documentId, DocumentShare.ShareStatus status);
    boolean existsByDocumentIdAndSharedWithAndStatus(UUID documentId, UUID sharedWith, DocumentShare.ShareStatus status);
}
