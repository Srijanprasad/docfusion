package com.docfusion.repository;

import com.docfusion.entity.Document;
import com.docfusion.entity.enums.DocumentStatus;
import com.docfusion.entity.enums.FileType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DocumentRepository extends JpaRepository<Document, UUID>,
        JpaSpecificationExecutor<Document> {

    Page<Document> findByCreatedBy(UUID userId, Pageable pageable);

    Page<Document> findByCreatedByAndStatus(UUID userId, DocumentStatus status, Pageable pageable);

    Page<Document> findByFileType(FileType fileType, Pageable pageable);

    Optional<Document> findBySha256Hash(String sha256Hash);

    List<Document> findByCreatedByAndFavoriteTrue(UUID userId);

    @Query("SELECT d FROM Document d WHERE d.createdBy = :userId AND d.name LIKE %:query%")
    List<Document> searchByName(@Param("userId") UUID userId, @Param("query") String query);

    @Query("SELECT d FROM Document d WHERE d.createdBy = :userId ORDER BY d.lastReadAt DESC NULLS LAST")
    List<Document> findRecentByUser(@Param("userId") UUID userId, Pageable pageable);

    long countByCreatedBy(UUID userId);

    long countByCreatedByAndFileType(UUID userId, FileType fileType);
}
