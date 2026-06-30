package com.docfusion.repository;

import com.docfusion.entity.SearchHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SearchHistoryRepository extends JpaRepository<SearchHistoryEntity, UUID>,
        JpaSpecificationExecutor<SearchHistoryEntity> {

    List<SearchHistoryEntity> findByUserIdAndDocumentId(String userId, String documentId);

    List<SearchHistoryEntity> findByUserIdOrderBySearchedAtDesc(String userId);

    void deleteByDocumentId(String documentId);
}
