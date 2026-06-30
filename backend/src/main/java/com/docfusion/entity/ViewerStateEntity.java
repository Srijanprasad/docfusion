package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "viewer_states", indexes = {
        @Index(name = "idx_viewer_document", columnList = "document_id"),
        @Index(name = "idx_viewer_user", columnList = "user_id"),
})
public class ViewerStateEntity extends BaseEntity {

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "current_page")
    private Integer currentPage;

    @Column(name = "total_pages")
    private Integer totalPages;

    @Column(name = "zoom_level")
    private Double zoomLevel;

    @Column(name = "rotation")
    private Integer rotation;

    @Column(name = "view_mode", length = 50)
    private String viewMode;

    @Column(name = "reading_mode", length = 50)
    private String readingMode;

    @Column(name = "theme", length = 50)
    private String theme;

    @Column(name = "sidebar_open", nullable = false)
    private Boolean sidebarOpen = false;

    @Column(name = "sidebar_tab", length = 50)
    private String sidebarTab;

    @Column(name = "sidebar_width")
    private Integer sidebarWidth;

    @Column(name = "fullscreen", nullable = false)
    private Boolean fullscreen = false;

    @Column(name = "scroll_position_x")
    private Double scrollPositionX;

    @Column(name = "scroll_position_y")
    private Double scrollPositionY;

    @Column(name = "window_width")
    private Integer windowWidth;

    @Column(name = "window_height")
    private Integer windowHeight;

    @Column(name = "last_accessed_at", nullable = false)
    private Instant lastAccessedAt;
}
