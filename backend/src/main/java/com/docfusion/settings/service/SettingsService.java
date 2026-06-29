package com.docfusion.settings.service;

import com.docfusion.settings.entity.UserSettings;
import com.docfusion.settings.repository.UserSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class SettingsService {

    private final UserSettingsRepository repository;

    public SettingsService(UserSettingsRepository repository) {
        this.repository = repository;
    }

    public UserSettings getSettings(UUID userId) {
        return repository.findById(userId)
                .orElseGet(() -> createDefaultSettings(userId));
    }

    public UserSettings updateSettings(UUID userId, Map<String, Object> updates) {
        UserSettings settings = repository.findById(userId)
                .orElseGet(() -> createDefaultSettings(userId));

        updates.forEach((key, value) -> applyUpdate(settings, key, value));
        settings.setUpdatedAt(Instant.now());
        return repository.save(settings);
    }

    public UserSettings patchSettings(UUID userId, Map<String, Object> updates) {
        return updateSettings(userId, updates);
    }

    public void resetSettings(UUID userId) {
        UserSettings defaults = createDefaultSettings(userId);
        repository.save(defaults);
    }

    private UserSettings createDefaultSettings(UUID userId) {
        UserSettings defaults = new UserSettings();
        defaults.setUserId(userId);
        return repository.save(defaults);
    }

    private void applyUpdate(UserSettings s, String key, Object value) {
        try {
            switch (key) {
                case "theme" -> s.setTheme(toString(value));
                case "language" -> s.setLanguage(toString(value));
                case "fontSize" -> s.setFontSize(toInt(value));
                case "fontFamily" -> s.setFontFamily(toString(value));
                case "lineHeight" -> s.setLineHeight(toDouble(value));
                case "defaultReadingMode" -> s.setDefaultReadingMode(toString(value));
                case "defaultZoom" -> s.setDefaultZoom(toDouble(value));
                case "sidebarDefaultOpen" -> s.setSidebarDefaultOpen(toBool(value));
                case "autoSaveInterval" -> s.setAutoSaveInterval(toInt(value));
                case "enableSmartResume" -> s.setEnableSmartResume(toBool(value));
                case "enableAutoSync" -> s.setEnableAutoSync(toBool(value));
                case "enableNotifications" -> s.setEnableNotifications(toBool(value));
                case "enableKeyboardShortcuts" -> s.setEnableKeyboardShortcuts(toBool(value));
                case "confirmBeforeDelete" -> s.setConfirmBeforeDelete(toBool(value));
                case "thumbnailQuality" -> s.setThumbnailQuality(toInt(value));
                case "maxRecentFiles" -> s.setMaxRecentFiles(toInt(value));
                case "ocrLanguage" -> s.setOcrLanguage(toString(value));
                case "converterQuality" -> s.setConverterQuality(toString(value));
                case "dateFormat" -> s.setDateFormat(toString(value));
                case "timeFormat" -> s.setTimeFormat(toString(value));
                case "weekStartDay" -> s.setWeekStartDay(toInt(value));
                case "defaultAnnotationColor" -> s.setDefaultAnnotationColor(toString(value));
                case "defaultHighlightColor" -> s.setDefaultHighlightColor(toString(value));
                case "defaultOpacity" -> s.setDefaultOpacity(toDouble(value));
                case "defaultLineWidth" -> s.setDefaultLineWidth(toDouble(value));
                default -> { }
            }
        } catch (Exception ignored) { }
    }

    private String toString(Object v) { return v != null ? v.toString() : null; }
    private int toInt(Object v) { return v instanceof Number n ? n.intValue() : Integer.parseInt(v.toString()); }
    private double toDouble(Object v) { return v instanceof Number n ? n.doubleValue() : Double.parseDouble(v.toString()); }
    private boolean toBool(Object v) { return v instanceof Boolean b ? b : Boolean.parseBoolean(v.toString()); }
}
