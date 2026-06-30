package com.docfusion.repository;

import com.docfusion.entity.Bookmark;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, UUID>,
        JpaSpecificationExecutor<Bookmark> {

    List<Bookmark> findByUserIdAndDocumentIdOrderByPageNumber(String userId, String documentId);

    Page<Bookmark> findByUserId(String userId, Pageable pageable);

    List<Bookmark> findByUserIdAndFolderId(String userId, String folderId);

    List<Bookmark> findByUserIdAndPinnedTrue(String userId);

    long countByUserId(String userId);

    long countByUserIdAndDocumentId(String userId, String documentId);

    List<Bookmark> findByDocumentId(String documentId);

    long countByDocumentId(String documentId);

    void deleteByDocumentId(String documentId);

    void deleteByUserIdAndDocumentId(String userId, String documentId);
}
