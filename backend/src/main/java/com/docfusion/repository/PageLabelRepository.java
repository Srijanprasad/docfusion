package com.docfusion.repository;

import com.docfusion.entity.PageLabelEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PageLabelRepository extends JpaRepository<PageLabelEntity, UUID>,
        JpaSpecificationExecutor<PageLabelEntity> {

    Optional<PageLabelEntity> findByDocumentIdAndPageNumber(String documentId, Integer pageNumber);

    List<PageLabelEntity> findByDocumentIdOrderByPageNumberAsc(String documentId);

    void deleteByDocumentId(String documentId);
}
