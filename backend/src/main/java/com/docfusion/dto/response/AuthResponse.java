package com.docfusion.dto.response;

import java.util.List;
import java.util.UUID;

public record AuthResponse(
        UUID userId,
        String username,
        String email,
        String displayName,
        String accessToken,
        String refreshToken,
        long expiresIn,
        List<String> roles,
        boolean twoFactorRequired
) {
    public static AuthResponseBuilder builder() { return new AuthResponseBuilder(); }

    public static class AuthResponseBuilder {
        private UUID userId;
        private String username;
        private String email;
        private String displayName;
        private String accessToken;
        private String refreshToken;
        private long expiresIn;
        private List<String> roles;
        private boolean twoFactorRequired;

        AuthResponseBuilder() {}

        public AuthResponseBuilder userId(UUID userId) { this.userId = userId; return this; }
        public AuthResponseBuilder username(String username) { this.username = username; return this; }
        public AuthResponseBuilder email(String email) { this.email = email; return this; }
        public AuthResponseBuilder displayName(String displayName) { this.displayName = displayName; return this; }
        public AuthResponseBuilder accessToken(String accessToken) { this.accessToken = accessToken; return this; }
        public AuthResponseBuilder refreshToken(String refreshToken) { this.refreshToken = refreshToken; return this; }
        public AuthResponseBuilder expiresIn(long expiresIn) { this.expiresIn = expiresIn; return this; }
        public AuthResponseBuilder roles(List<String> roles) { this.roles = roles; return this; }
        public AuthResponseBuilder twoFactorRequired(boolean twoFactorRequired) { this.twoFactorRequired = twoFactorRequired; return this; }

        public AuthResponse build() {
            return new AuthResponse(userId, username, email, displayName, accessToken, refreshToken, expiresIn, roles, twoFactorRequired);
        }
    }
}
