package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "reading_sessions", indexes = {
        @Index(name = "idx_reading_session_user_doc", columnList = "user_id, document_id"),
        @Index(name = "idx_reading_session_start", columnList = "started_at"),
})
public class ReadingSession extends BaseEntity {

    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "ended_at")
    private Instant endedAt;

    @Column(name = "duration_seconds")
    private Long durationSeconds;

    @Column(name = "page_start")
    private Integer pageStart;

    @Column(name = "page_end")
    private Integer pageEnd;

    @Column(name = "pages_read")
    private Integer pagesRead;

    @Column(name = "scroll_position")
    private Double scrollPosition;

    @Column(name = "zoom_level")
    private Double zoomLevel;

    @Column(name = "window_width")
    private Integer windowWidth;

    @Column(name = "window_height")
    private Integer windowHeight;

    @Column(name = "theme", length = 20)
    private String theme;

    @Column(name = "reading_mode", length = 20)
    private String readingMode;

    @Column(name = "brightness")
    private Double brightness;

    @Column(name = "rotation")
    private Integer rotation;

    @Column(name = "sidebar_open")
    private Boolean sidebarOpen;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    public ReadingSession() {}

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getEndedAt() { return endedAt; }
    public void setEndedAt(Instant endedAt) { this.endedAt = endedAt; }
    public Long getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(Long durationSeconds) { this.durationSeconds = durationSeconds; }
    public Integer getPageStart() { return pageStart; }
    public void setPageStart(Integer pageStart) { this.pageStart = pageStart; }
    public Integer getPageEnd() { return pageEnd; }
    public void setPageEnd(Integer pageEnd) { this.pageEnd = pageEnd; }
    public Integer getPagesRead() { return pagesRead; }
    public void setPagesRead(Integer pagesRead) { this.pagesRead = pagesRead; }
    public Double getScrollPosition() { return scrollPosition; }
    public void setScrollPosition(Double scrollPosition) { this.scrollPosition = scrollPosition; }
    public Double getZoomLevel() { return zoomLevel; }
    public void setZoomLevel(Double zoomLevel) { this.zoomLevel = zoomLevel; }
    public Integer getWindowWidth() { return windowWidth; }
    public void setWindowWidth(Integer windowWidth) { this.windowWidth = windowWidth; }
    public Integer getWindowHeight() { return windowHeight; }
    public void setWindowHeight(Integer windowHeight) { this.windowHeight = windowHeight; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public String getReadingMode() { return readingMode; }
    public void setReadingMode(String readingMode) { this.readingMode = readingMode; }
    public Double getBrightness() { return brightness; }
    public void setBrightness(Double brightness) { this.brightness = brightness; }
    public Integer getRotation() { return rotation; }
    public void setRotation(Integer rotation) { this.rotation = rotation; }
    public Boolean getSidebarOpen() { return sidebarOpen; }
    public void setSidebarOpen(Boolean sidebarOpen) { this.sidebarOpen = sidebarOpen; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
