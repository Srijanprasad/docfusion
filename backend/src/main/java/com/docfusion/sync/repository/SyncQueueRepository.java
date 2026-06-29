package com.docfusion.sync.repository;

import com.docfusion.sync.entity.SyncQueue;
import com.docfusion.sync.entity.SyncQueue.SyncStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SyncQueueRepository extends JpaRepository<SyncQueue, UUID> {

    List<SyncQueue> findByUserIdAndStatusOrderByCreatedAtAsc(UUID userId, SyncStatus status);

    List<SyncQueue> findByUserIdOrderByCreatedAtAsc(UUID userId);

    List<SyncQueue> findByStatusAndRetryCountLessThan(SyncStatus status, int maxRetries);

    List<SyncQueue> findByEntityTypeAndEntityId(String entityType, String entityId);

    long countByUserIdAndStatus(UUID userId, SyncStatus status);
}
