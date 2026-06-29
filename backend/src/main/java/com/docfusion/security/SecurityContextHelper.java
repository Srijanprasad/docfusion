package com.docfusion.security;

import com.docfusion.entity.User;
import com.docfusion.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class SecurityContextHelper {

    private final UserRepository userRepository;

    public User getCurrentUser() {
        UUID userId = com.docfusion.util.SecurityUtils.getCurrentUserIdOrThrow();
        return userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userId));
    }

    public boolean isOwnerOrAdmin(UUID resourceOwnerId) {
        UUID currentUserId = com.docfusion.util.SecurityUtils.getCurrentUserIdOrThrow();
        boolean isAdmin = com.docfusion.util.SecurityUtils.getCurrentUserRoles().stream()
                .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_SUPER_ADMIN"));
        return currentUserId.equals(resourceOwnerId) || isAdmin;
    }
}
