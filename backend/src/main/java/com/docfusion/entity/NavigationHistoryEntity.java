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
@Table(name = "navigation_history", indexes = {
        @Index(name = "idx_nav_document", columnList = "document_id"),
        @Index(name = "idx_nav_user", columnList = "user_id"),
})
public class NavigationHistoryEntity extends BaseEntity {

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "page_number", nullable = false)
    private Integer pageNumber;

    @Column(name = "zoom_level")
    private Double zoomLevel;

    @Column(name = "scroll_position_x")
    private Double scrollPositionX;

    @Column(name = "scroll_position_y")
    private Double scrollPositionY;

    @Column(name = "visited_at", nullable = false)
    private Instant visitedAt;
}
