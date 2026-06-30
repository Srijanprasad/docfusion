package com.docfusion.repository;

import com.docfusion.entity.ReadingStatisticsEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReadingStatisticsRepository extends JpaRepository<ReadingStatisticsEntity, UUID>,
        JpaSpecificationExecutor<ReadingStatisticsEntity> {

    List<ReadingStatisticsEntity> findByDocumentId(String documentId);

    List<ReadingStatisticsEntity> findByUserId(String userId);

    List<ReadingStatisticsEntity> findByDocumentIdAndUserId(String documentId, String userId);
}
