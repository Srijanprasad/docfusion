package com.docfusion.collaboration.service;

import com.docfusion.collaboration.dto.DocumentShareDto;
import com.docfusion.collaboration.dto.CreateShareRequest;
import com.docfusion.collaboration.entity.DocumentShare;
import com.docfusion.collaboration.repository.DocumentShareRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class DocumentShareService {

    private final DocumentShareRepository repository;

    public DocumentShareService(DocumentShareRepository repository) {
        this.repository = repository;
    }

    public DocumentShareDto createShare(CreateShareRequest request, UUID sharedBy) {
        if (repository.existsByDocumentIdAndSharedWithAndStatus(
                request.getDocumentId(), request.getSharedWith(), DocumentShare.ShareStatus.PENDING)) {
            throw new RuntimeException("Share already pending for this user");
        }

        DocumentShare share = new DocumentShare();
        share.setDocumentId(request.getDocumentId());
        share.setSharedBy(sharedBy);
        share.setSharedWith(request.getSharedWith());
        share.setPermission(DocumentShare.SharePermission.valueOf(request.getPermission() != null ?
                request.getPermission().toUpperCase() : "VIEW"));
        share.setStatus(DocumentShare.ShareStatus.PENDING);
        share.setMessage(request.getMessage());
        share = repository.save(share);
        return toDto(share);
    }

    public List<DocumentShareDto> getSharesForUser(UUID userId) {
        return repository.findBySharedWithOrderByCreatedAtDesc(userId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<DocumentShareDto> getSharesByUser(UUID userId) {
        return repository.findBySharedByOrderByCreatedAtDesc(userId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<DocumentShareDto> getSharesForDocument(UUID documentId) {
        return repository.findByDocumentIdOrderByCreatedAtDesc(documentId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public DocumentShareDto respondToShare(UUID shareId, boolean accept) {
        DocumentShare share = repository.findById(shareId)
                .orElseThrow(() -> new RuntimeException("Share not found: " + shareId));
        share.setStatus(accept ? DocumentShare.ShareStatus.ACCEPTED : DocumentShare.ShareStatus.DECLINED);
        if (accept) share.setAcceptedAt(Instant.now());
        share = repository.save(share);
        return toDto(share);
    }

    public void revokeShare(UUID shareId) {
        DocumentShare share = repository.findById(shareId)
                .orElseThrow(() -> new RuntimeException("Share not found: " + shareId));
        share.setStatus(DocumentShare.ShareStatus.REVOKED);
        repository.save(share);
    }

    public void deleteShare(UUID shareId) {
        repository.deleteById(shareId);
    }

    public boolean hasAccess(UUID documentId, UUID userId, DocumentShare.SharePermission minPermission) {
        List<DocumentShare> shares = repository.findByDocumentIdAndSharedWith(documentId, userId);
        return shares.stream().anyMatch(s -> {
            if (s.getStatus() != DocumentShare.ShareStatus.ACCEPTED) return false;
            return s.getPermission().ordinal() >= minPermission.ordinal();
        });
    }

    private DocumentShareDto toDto(DocumentShare share) {
        DocumentShareDto dto = new DocumentShareDto();
        dto.setId(share.getId());
        dto.setDocumentId(share.getDocumentId());
        dto.setSharedBy(share.getSharedBy());
        dto.setSharedWith(share.getSharedWith());
        dto.setPermission(share.getPermission().name());
        dto.setStatus(share.getStatus().name());
        dto.setExpiresAt(share.getExpiresAt());
        dto.setMessage(share.getMessage());
        dto.setCreatedAt(share.getCreatedAt());
        return dto;
    }
}
