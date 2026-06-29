package com.docfusion.sync.repository;

import com.docfusion.sync.entity.SyncConflict;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SyncConflictRepository extends JpaRepository<SyncConflict, UUID> {

    List<SyncConflict> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<SyncConflict> findByUserIdAndResolution(UUID userId, SyncConflict.ConflictResolution resolution);

    long countByUserIdAndResolution(UUID userId, SyncConflict.ConflictResolution resolution);
}
