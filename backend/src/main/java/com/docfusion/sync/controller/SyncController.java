package com.docfusion.sync.controller;

import com.docfusion.sync.dto.SyncBatchRequest;
import com.docfusion.sync.dto.SyncBatchResponse;
import com.docfusion.sync.dto.SyncConflictDto;
import com.docfusion.sync.dto.SyncQueueDto;
import com.docfusion.sync.entity.SyncConflict;
import com.docfusion.sync.entity.SyncQueue;
import com.docfusion.sync.service.SyncService;
import com.docfusion.util.SecurityUtils;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sync")
public class SyncController {

    private final SyncService syncService;

    public SyncController(SyncService syncService) {
        this.syncService = syncService;
    }

    @PostMapping("/enqueue")
    public ResponseEntity<SyncQueueDto> enqueue(@RequestBody SyncQueueDto request) {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        SyncQueue.OperationType op = request.getOperation() != null
                ? request.getOperation()
                : SyncQueue.OperationType.UPDATE;
        return ResponseEntity.ok(syncService.enqueue(userId, request.getEntityType(),
                request.getEntityId(), op, request.getPayload()));
    }

    @PostMapping("/batch")
    public ResponseEntity<SyncBatchResponse> processBatch(@RequestBody SyncBatchRequest request) {
        return ResponseEntity.ok(syncService.processBatch(request));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<SyncQueueDto>> getPendingSyncs() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(syncService.getPendingSyncs(userId));
    }

    @GetMapping
    public ResponseEntity<List<SyncQueueDto>> getAllSyncs() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(syncService.getAllSyncs(userId));
    }

    @PostMapping("/{syncId}/complete")
    public ResponseEntity<Void> markCompleted(@PathVariable UUID syncId) {
        syncService.markCompleted(syncId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{syncId}/fail")
    public ResponseEntity<Void> markFailed(@PathVariable UUID syncId, @RequestBody(required = false) String errorMessage) {
        syncService.markFailed(syncId, errorMessage);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/pending/count")
    public ResponseEntity<Long> getPendingCount() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(syncService.getPendingCount(userId));
    }

    @GetMapping("/conflicts")
    public ResponseEntity<List<SyncConflictDto>> getConflicts() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(syncService.getConflicts(userId));
    }

    @PostMapping("/conflicts/{conflictId}/resolve")
    public ResponseEntity<SyncConflictDto> resolveConflict(
            @PathVariable UUID conflictId,
            @RequestParam SyncConflict.ConflictResolution resolution,
            @RequestBody(required = false) String mergedPayload) {
        return ResponseEntity.ok(syncService.resolveConflict(conflictId, resolution, mergedPayload));
    }

    @PostMapping("/retry")
    public ResponseEntity<Void> retryFailed() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        syncService.retryFailed(userId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/cleanup")
    public ResponseEntity<Void> cleanup(@RequestParam(defaultValue = "30") int retentionDays) {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        syncService.cleanupOldSyncs(userId, retentionDays);
        return ResponseEntity.ok().build();
    }
}
