package com.docfusion.settings.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_settings")
public class UserSettings {

    @Id
    @Column(name = "user_id", nullable = false, length = 36)
    private UUID userId;

    @Column(name = "theme", length = 20)
    private String theme = "system";

    @Column(name = "language", length = 10)
    private String language = "en";

    @Column(name = "font_size")
    private int fontSize = 14;

    @Column(name = "font_family", length = 50)
    private String fontFamily = "Inter";

    @Column(name = "line_height")
    private double lineHeight = 1.6;

    @Column(name = "default_reading_mode", length = 20)
    private String defaultReadingMode = "scroll";

    @Column(name = "default_zoom")
    private double defaultZoom = 1.0;

    @Column(name = "sidebar_default_open")
    private boolean sidebarDefaultOpen = true;

    @Column(name = "auto_save_interval")
    private int autoSaveInterval = 30000;

    @Column(name = "enable_smart_resume")
    private boolean enableSmartResume = true;

    @Column(name = "enable_auto_sync")
    private boolean enableAutoSync = false;

    @Column(name = "enable_notifications")
    private boolean enableNotifications = true;

    @Column(name = "enable_keyboard_shortcuts")
    private boolean enableKeyboardShortcuts = true;

    @Column(name = "confirm_before_delete")
    private boolean confirmBeforeDelete = true;

    @Column(name = "thumbnail_quality")
    private int thumbnailQuality = 80;

    @Column(name = "max_recent_files")
    private int maxRecentFiles = 20;

    @Column(name = "ocr_language", length = 20)
    private String ocrLanguage = "eng";

    @Column(name = "converter_quality", length = 20)
    private String converterQuality = "standard";

    @Column(name = "date_format", length = 20)
    private String dateFormat = "yyyy-MM-dd";

    @Column(name = "time_format", length = 20)
    private String timeFormat = "HH:mm:ss";

    @Column(name = "week_start_day")
    private int weekStartDay = 1;

    @Column(name = "default_annotation_color", length = 20)
    private String defaultAnnotationColor = "#FFEB3B";

    @Column(name = "default_highlight_color", length = 20)
    private String defaultHighlightColor = "#FFEB3B";

    @Column(name = "default_opacity")
    private double defaultOpacity = 0.4;

    @Column(name = "default_line_width")
    private double defaultLineWidth = 2.0;

    @Column(name = "updated_at")
    private Instant updatedAt = Instant.now();

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public int getFontSize() { return fontSize; }
    public void setFontSize(int fontSize) { this.fontSize = fontSize; }
    public String getFontFamily() { return fontFamily; }
    public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }
    public double getLineHeight() { return lineHeight; }
    public void setLineHeight(double lineHeight) { this.lineHeight = lineHeight; }
    public String getDefaultReadingMode() { return defaultReadingMode; }
    public void setDefaultReadingMode(String defaultReadingMode) { this.defaultReadingMode = defaultReadingMode; }
    public double getDefaultZoom() { return defaultZoom; }
    public void setDefaultZoom(double defaultZoom) { this.defaultZoom = defaultZoom; }
    public boolean isSidebarDefaultOpen() { return sidebarDefaultOpen; }
    public void setSidebarDefaultOpen(boolean sidebarDefaultOpen) { this.sidebarDefaultOpen = sidebarDefaultOpen; }
    public int getAutoSaveInterval() { return autoSaveInterval; }
    public void setAutoSaveInterval(int autoSaveInterval) { this.autoSaveInterval = autoSaveInterval; }
    public boolean isEnableSmartResume() { return enableSmartResume; }
    public void setEnableSmartResume(boolean enableSmartResume) { this.enableSmartResume = enableSmartResume; }
    public boolean isEnableAutoSync() { return enableAutoSync; }
    public void setEnableAutoSync(boolean enableAutoSync) { this.enableAutoSync = enableAutoSync; }
    public boolean isEnableNotifications() { return enableNotifications; }
    public void setEnableNotifications(boolean enableNotifications) { this.enableNotifications = enableNotifications; }
    public boolean isEnableKeyboardShortcuts() { return enableKeyboardShortcuts; }
    public void setEnableKeyboardShortcuts(boolean enableKeyboardShortcuts) { this.enableKeyboardShortcuts = enableKeyboardShortcuts; }
    public boolean isConfirmBeforeDelete() { return confirmBeforeDelete; }
    public void setConfirmBeforeDelete(boolean confirmBeforeDelete) { this.confirmBeforeDelete = confirmBeforeDelete; }
    public int getThumbnailQuality() { return thumbnailQuality; }
    public void setThumbnailQuality(int thumbnailQuality) { this.thumbnailQuality = thumbnailQuality; }
    public int getMaxRecentFiles() { return maxRecentFiles; }
    public void setMaxRecentFiles(int maxRecentFiles) { this.maxRecentFiles = maxRecentFiles; }
    public String getOcrLanguage() { return ocrLanguage; }
    public void setOcrLanguage(String ocrLanguage) { this.ocrLanguage = ocrLanguage; }
    public String getConverterQuality() { return converterQuality; }
    public void setConverterQuality(String converterQuality) { this.converterQuality = converterQuality; }
    public String getDateFormat() { return dateFormat; }
    public void setDateFormat(String dateFormat) { this.dateFormat = dateFormat; }
    public String getTimeFormat() { return timeFormat; }
    public void setTimeFormat(String timeFormat) { this.timeFormat = timeFormat; }
    public int getWeekStartDay() { return weekStartDay; }
    public void setWeekStartDay(int weekStartDay) { this.weekStartDay = weekStartDay; }
    public String getDefaultAnnotationColor() { return defaultAnnotationColor; }
    public void setDefaultAnnotationColor(String defaultAnnotationColor) { this.defaultAnnotationColor = defaultAnnotationColor; }
    public String getDefaultHighlightColor() { return defaultHighlightColor; }
    public void setDefaultHighlightColor(String defaultHighlightColor) { this.defaultHighlightColor = defaultHighlightColor; }
    public double getDefaultOpacity() { return defaultOpacity; }
    public void setDefaultOpacity(double defaultOpacity) { this.defaultOpacity = defaultOpacity; }
    public double getDefaultLineWidth() { return defaultLineWidth; }
    public void setDefaultLineWidth(double defaultLineWidth) { this.defaultLineWidth = defaultLineWidth; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
