package com.docfusion.sync.service;

import com.docfusion.sync.dto.SyncBatchRequest;
import com.docfusion.sync.dto.SyncBatchRequest.SyncOperation;
import com.docfusion.sync.dto.SyncBatchResponse;
import com.docfusion.sync.dto.SyncConflictDto;
import com.docfusion.sync.dto.SyncQueueDto;
import com.docfusion.sync.entity.SyncConflict;
import com.docfusion.sync.entity.SyncConflict.ConflictResolution;
import com.docfusion.sync.entity.SyncQueue;
import com.docfusion.sync.entity.SyncQueue.OperationType;
import com.docfusion.sync.entity.SyncQueue.SyncStatus;
import com.docfusion.sync.repository.SyncConflictRepository;
import com.docfusion.sync.repository.SyncQueueRepository;
import com.docfusion.util.SecurityUtils;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class SyncService {

    private static final long CONFLICT_THRESHOLD_MS = 5000;

    private final SyncQueueRepository queueRepository;
    private final SyncConflictRepository conflictRepository;
    private final ObjectMapper objectMapper;

    public SyncService(SyncQueueRepository queueRepository,
                       SyncConflictRepository conflictRepository,
                       ObjectMapper objectMapper) {
        this.queueRepository = queueRepository;
        this.conflictRepository = conflictRepository;
        this.objectMapper = objectMapper;
    }

    public SyncQueueDto enqueue(UUID userId, String entityType, String entityId,
                                OperationType operation, String payload) {
        SyncQueue entry = new SyncQueue();
        entry.setUserId(userId);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setOperation(operation);
        entry.setPayload(payload);
        entry.setClientVersion(System.currentTimeMillis());
        entry.setStatus(SyncStatus.PENDING);
        return SyncQueueDto.fromEntity(queueRepository.save(entry));
    }

    public SyncBatchResponse processBatch(SyncBatchRequest request) {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        SyncBatchResponse response = new SyncBatchResponse();
        List<SyncQueueDto> results = new ArrayList<>();
        int succeeded = 0, failed = 0, conflicts = 0;

        for (SyncOperation op : request.getOperations()) {
            try {
                List<SyncQueue> existing = queueRepository
                        .findByEntityTypeAndEntityId(op.getEntityType(), op.getEntityId());

                Optional<SyncQueue> pendingOp = existing.stream()
                        .filter(e -> e.getStatus() == SyncStatus.PENDING)
                        .findFirst();

                if (pendingOp.isPresent()) {
                    SyncQueue existingOp = pendingOp.get();
                    if (isConflict(existingOp, op)) {
                        SyncConflict conflict = createConflict(userId, op, existingOp.getPayload());
                        conflicts++;
                        results.add(SyncQueueDto.fromEntity(existingOp));
                        continue;
                    }
                    existingOp.setPayload(op.getPayload());
                    existingOp.setClientVersion(op.getClientVersion());
                    existingOp.setUpdatedAt(Instant.now());
                    results.add(SyncQueueDto.fromEntity(queueRepository.save(existingOp)));
                } else {
                    SyncQueue entry = new SyncQueue();
                    entry.setUserId(userId);
                    entry.setEntityType(op.getEntityType());
                    entry.setEntityId(op.getEntityId());
                    entry.setOperation(OperationType.valueOf(op.getOperation()));
                    entry.setPayload(op.getPayload());
                    entry.setClientVersion(op.getClientVersion());
                    entry.setStatus(SyncStatus.PENDING);
                    results.add(SyncQueueDto.fromEntity(queueRepository.save(entry)));
                }
                succeeded++;
            } catch (Exception e) {
                failed++;
                SyncQueueDto dto = new SyncQueueDto();
                dto.setErrorMessage(e.getMessage());
                dto.setStatus(SyncStatus.FAILED);
                results.add(dto);
            }
        }

        response.setResults(results);
        response.setTotalProcessed(request.getOperations().size());
        response.setSucceeded(succeeded);
        response.setFailed(failed);
        response.setConflicts(conflicts);
        response.setServerVersion(String.valueOf(System.currentTimeMillis()));
        return response;
    }

    public List<SyncQueueDto> getPendingSyncs(UUID userId) {
        return queueRepository.findByUserIdAndStatusOrderByCreatedAtAsc(userId, SyncStatus.PENDING)
                .stream()
                .map(SyncQueueDto::fromEntity)
                .toList();
    }

    public List<SyncQueueDto> getAllSyncs(UUID userId) {
        return queueRepository.findByUserIdOrderByCreatedAtAsc(userId)
                .stream()
                .map(SyncQueueDto::fromEntity)
                .toList();
    }

    public void markCompleted(UUID syncId) {
        queueRepository.findById(syncId).ifPresent(entry -> {
            entry.setStatus(SyncStatus.COMPLETED);
            entry.setUpdatedAt(Instant.now());
            entry.setCompletedAt(Instant.now());
            queueRepository.save(entry);
        });
    }

    public void markFailed(UUID syncId, String errorMessage) {
        queueRepository.findById(syncId).ifPresent(entry -> {
            entry.setStatus(SyncStatus.FAILED);
            entry.setErrorMessage(errorMessage);
            entry.setRetryCount(entry.getRetryCount() + 1);
            entry.setUpdatedAt(Instant.now());
            queueRepository.save(entry);
        });
    }

    public long getPendingCount(UUID userId) {
        return queueRepository.countByUserIdAndStatus(userId, SyncStatus.PENDING);
    }

    public List<SyncConflictDto> getConflicts(UUID userId) {
        return conflictRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(SyncConflictDto::fromEntity)
                .toList();
    }

    public SyncConflictDto resolveConflict(UUID conflictId, ConflictResolution resolution, String mergedPayload) {
        return conflictRepository.findById(conflictId).map(conflict -> {
            UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
            conflict.setResolution(resolution);
            conflict.setResolvedBy(userId);
            conflict.setResolvedAt(Instant.now());
            if (mergedPayload != null) {
                conflict.setMergedPayload(mergedPayload);
            }
            if (resolution == ConflictResolution.USE_CLIENT) {
                conflict.setMergedPayload(conflict.getClientPayload());
            } else if (resolution == ConflictResolution.USE_SERVER) {
                conflict.setMergedPayload(conflict.getServerPayload());
            }
            return SyncConflictDto.fromEntity(conflictRepository.save(conflict));
        }).orElseThrow(() -> new RuntimeException("Conflict not found: " + conflictId));
    }

    public void cleanupOldSyncs(UUID userId, int retentionDays) {
        Instant cutoff = Instant.now().minusSeconds(retentionDays * 86400L);
        List<SyncQueue> oldEntries = queueRepository.findByUserIdOrderByCreatedAtAsc(userId)
                .stream()
                .filter(e -> e.getCreatedAt().isBefore(cutoff)
                        && (e.getStatus() == SyncStatus.COMPLETED || e.getStatus() == SyncStatus.SKIPPED))
                .toList();
        queueRepository.deleteAll(oldEntries);
    }

    public void retryFailed(UUID userId) {
        List<SyncQueue> failed = queueRepository.findByUserIdAndStatusOrderByCreatedAtAsc(userId, SyncStatus.FAILED);
        for (SyncQueue entry : failed) {
            if (entry.getRetryCount() < entry.getMaxRetries()) {
                entry.setStatus(SyncStatus.PENDING);
                entry.setErrorMessage(null);
                entry.setUpdatedAt(Instant.now());
                queueRepository.save(entry);
            }
        }
    }

    private boolean isConflict(SyncQueue existing, SyncOperation incoming) {
        long timeDiff = Math.abs(existing.getClientVersion() - incoming.getClientVersion());
        if (timeDiff < CONFLICT_THRESHOLD_MS) {
            return false;
        }
        if (existing.getPayload() == null || incoming.getPayload() == null) {
            return false;
        }
        try {
            JsonNode existingNode = objectMapper.readTree(existing.getPayload());
            JsonNode incomingNode = objectMapper.readTree(incoming.getPayload());
            return !existingNode.equals(incomingNode);
        } catch (JsonProcessingException e) {
            return !existing.getPayload().equals(incoming.getPayload());
        }
    }

    private SyncConflict createConflict(UUID userId, SyncOperation incoming, String existingPayload) {
        SyncConflict conflict = new SyncConflict();
        conflict.setUserId(userId);
        conflict.setEntityType(incoming.getEntityType());
        conflict.setEntityId(incoming.getEntityId());
        conflict.setClientPayload(incoming.getPayload());
        conflict.setServerPayload(existingPayload);
        conflict.setResolution(ConflictResolution.NONE);
        return conflictRepository.save(conflict);
    }
}
