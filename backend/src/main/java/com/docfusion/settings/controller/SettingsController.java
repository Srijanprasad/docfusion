package com.docfusion.settings.controller;

import com.docfusion.settings.entity.UserSettings;
import com.docfusion.settings.service.SettingsService;
import com.docfusion.util.SecurityUtils;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/settings")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public ResponseEntity<UserSettings> getSettings() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(settingsService.getSettings(userId));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserSettings> getSettingsForUser(@PathVariable UUID userId) {
        return ResponseEntity.ok(settingsService.getSettings(userId));
    }

    @PutMapping
    public ResponseEntity<UserSettings> updateSettings(@RequestBody Map<String, Object> updates) {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(settingsService.updateSettings(userId, updates));
    }

    @PatchMapping
    public ResponseEntity<UserSettings> patchSettings(@RequestBody Map<String, Object> updates) {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        return ResponseEntity.ok(settingsService.patchSettings(userId, updates));
    }

    @PostMapping("/reset")
    public ResponseEntity<Void> resetSettings() {
        UUID userId = SecurityUtils.getCurrentUserIdOrThrow();
        settingsService.resetSettings(userId);
        return ResponseEntity.ok().build();
    }
}
