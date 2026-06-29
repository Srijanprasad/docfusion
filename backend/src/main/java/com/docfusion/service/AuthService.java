package com.docfusion.service;

import com.docfusion.dto.request.LoginRequest;
import com.docfusion.dto.request.RegisterRequest;
import com.docfusion.dto.response.AuthResponse;
import com.docfusion.dto.response.UserResponse;
import com.docfusion.entity.User;
import com.docfusion.entity.Role;
import com.docfusion.entity.enums.RoleType;
import com.docfusion.exception.BusinessException;
import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.mapper.UserMapper;
import com.docfusion.repository.RoleRepository;
import com.docfusion.repository.UserRepository;
import com.docfusion.security.jwt.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class AuthService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserMapper userMapper;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.debug("Registering new user: {}", request.username());

        if (userRepository.existsByUsername(request.username())) {
            throw new BusinessException("Username already exists", "USERNAME_EXISTS", HttpStatus.CONFLICT);
        }
        if (userRepository.existsByEmail(request.email())) {
            throw new BusinessException("Email already exists", "EMAIL_EXISTS", HttpStatus.CONFLICT);
        }

        Role userRole = roleRepository.findByName(RoleType.ROLE_USER.name())
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(RoleType.ROLE_USER.name())
                        .description("Standard user role")
                        .systemRole(true)
                        .build()));

        User user = User.builder()
                .username(request.username())
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .displayName(request.displayName() != null ? request.displayName() : request.username())
                .emailVerified(false)
                .active(true)
                .roleType(RoleType.ROLE_USER)
                .roles(new HashSet<>(Set.of(userRole)))
                .build();

        user = userRepository.save(user);
        log.info("User registered successfully: {}", user.getUsername());

        return generateAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        log.debug("Login attempt for user: {}", request.username());

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.username(), request.password()));
        } catch (BadCredentialsException e) {
            userRepository.incrementFailedLoginAttempts(request.username());
            log.warn("Failed login attempt for user: {}", request.username());
            throw new BusinessException("Invalid username or password", "INVALID_CREDENTIALS",
                    HttpStatus.UNAUTHORIZED);
        }

        User user = userRepository.findByUsername(request.username())
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", request.username()));

        if (!user.isActive()) {
            throw new BusinessException("Account is deactivated", "ACCOUNT_DEACTIVATED",
                    HttpStatus.FORBIDDEN);
        }
        if (user.isAccountLocked()) {
            throw new BusinessException("Account is locked due to too many failed attempts",
                    "ACCOUNT_LOCKED", HttpStatus.FORBIDDEN);
        }

        userRepository.updateLastLogin(user.getId(), Instant.now());
        log.info("User logged in successfully: {}", user.getUsername());

        return generateAuthResponse(user);
    }

    public AuthResponse refreshToken(String refreshToken) {
        if (!jwtTokenProvider.validateToken(refreshToken) || !jwtTokenProvider.isRefreshToken(refreshToken)) {
            throw new BusinessException("Invalid refresh token", "INVALID_REFRESH_TOKEN",
                    HttpStatus.UNAUTHORIZED);
        }

        UUID userId = jwtTokenProvider.getUserIdFromToken(refreshToken);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        return generateAuthResponse(user);
    }

    @Cacheable(value = "users", key = "#userId")
    public UserResponse getUserProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        return userMapper.toResponse(user);
    }

    @CacheEvict(value = "users", key = "#userId")
    @Transactional
    public void deleteUser(UUID userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", userId);
        }
        userRepository.deleteById(userId);
        log.info("User deleted: {}", userId);
    }

    private AuthResponse generateAuthResponse(User user) {
        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .toList();

        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(),
                user.getUsername(), roles);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        return AuthResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .displayName(user.getDisplayName())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(jwtTokenProvider.getExpirationMs())
                .roles(roles)
                .twoFactorRequired(user.isTwoFactorEnabled())
                .build();
    }
}
