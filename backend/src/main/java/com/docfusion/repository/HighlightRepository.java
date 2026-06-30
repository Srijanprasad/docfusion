package com.docfusion.repository;

import com.docfusion.entity.HighlightEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface HighlightRepository extends JpaRepository<HighlightEntity, UUID>,
        JpaSpecificationExecutor<HighlightEntity> {

    List<HighlightEntity> findByDocumentId(String documentId);

    List<HighlightEntity> findByDocumentIdAndPageNumber(String documentId, Integer pageNumber);

    List<HighlightEntity> findByUserId(String userId);

    long countByDocumentId(String documentId);
}
