package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "bookmarks", indexes = {
        @Index(name = "idx_bookmark_user_doc", columnList = "user_id, document_id"),
        @Index(name = "idx_bookmark_folder", columnList = "folder_id"),
        @Index(name = "idx_bookmark_page", columnList = "page_number"),
})
public class Bookmark extends BaseEntity {

    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "folder_id", length = 36)
    private String folderId;

    @Column(name = "title", nullable = false, length = 500)
    private String title;

    @Column(name = "page_number", nullable = false)
    private Integer pageNumber;

    @Column(name = "zoom_level")
    private Double zoomLevel;

    @Column(name = "scroll_position_x")
    private Double scrollPositionX;

    @Column(name = "scroll_position_y")
    private Double scrollPositionY;

    @Lob
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "color", length = 20)
    private String color;

    @Column(name = "priority", length = 10)
    private String priority;

    @Column(name = "category", length = 100)
    private String category;

    @Column(name = "tags", length = 1000)
    private String tags;

    @Column(name = "emoji", length = 10)
    private String emoji;

    @Column(name = "pinned", nullable = false)
    private boolean pinned;

    @Column(name = "reminder_at")
    private Instant reminderAt;

    @Column(name = "sort_order")
    private Integer sortOrder;

    public Bookmark() {}

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
    public String getFolderId() { return folderId; }
    public void setFolderId(String folderId) { this.folderId = folderId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public Integer getPageNumber() { return pageNumber; }
    public void setPageNumber(Integer pageNumber) { this.pageNumber = pageNumber; }
    public Double getZoomLevel() { return zoomLevel; }
    public void setZoomLevel(Double zoomLevel) { this.zoomLevel = zoomLevel; }
    public Double getScrollPositionX() { return scrollPositionX; }
    public void setScrollPositionX(Double scrollPositionX) { this.scrollPositionX = scrollPositionX; }
    public Double getScrollPositionY() { return scrollPositionY; }
    public void setScrollPositionY(Double scrollPositionY) { this.scrollPositionY = scrollPositionY; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }
    public String getEmoji() { return emoji; }
    public void setEmoji(String emoji) { this.emoji = emoji; }
    public boolean isPinned() { return pinned; }
    public void setPinned(boolean pinned) { this.pinned = pinned; }
    public Instant getReminderAt() { return reminderAt; }
    public void setReminderAt(Instant reminderAt) { this.reminderAt = reminderAt; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
}
