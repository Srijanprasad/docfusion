package com.docfusion.repository;

import com.docfusion.entity.NavigationHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NavigationHistoryRepository extends JpaRepository<NavigationHistoryEntity, UUID>,
        JpaSpecificationExecutor<NavigationHistoryEntity> {

    List<NavigationHistoryEntity> findByDocumentIdAndUserIdOrderByVisitedAtDesc(String documentId, String userId);

    void deleteByDocumentId(String documentId);
}
