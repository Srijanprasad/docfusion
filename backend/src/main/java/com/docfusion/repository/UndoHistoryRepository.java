package com.docfusion.repository;

import com.docfusion.entity.UndoHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UndoHistoryRepository extends JpaRepository<UndoHistoryEntity, UUID>,
        JpaSpecificationExecutor<UndoHistoryEntity> {

    List<UndoHistoryEntity> findByDocumentIdOrderByCreatedAtDesc(String documentId);

    List<UndoHistoryEntity> findByDocumentIdAndUserIdOrderByCreatedAtDesc(String documentId, String userId);
}
