package com.docfusion.dto.response;

import java.util.UUID;

public record UserResponse(
        UUID id,
        String username,
        String email,
        String displayName,
        String avatarPath,
        boolean emailVerified,
        boolean twoFactorEnabled,
        String roleType,
        java.time.Instant createdAt,
        java.time.Instant lastLoginAt
) {}
