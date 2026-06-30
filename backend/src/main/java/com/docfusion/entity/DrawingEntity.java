package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "drawings", indexes = {
        @Index(name = "idx_drawing_document", columnList = "document_id"),
        @Index(name = "idx_drawing_user", columnList = "user_id"),
})
public class DrawingEntity extends BaseEntity {

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "page_number", nullable = false)
    private Integer pageNumber;

    @Lob
    @Column(name = "stroke_data", columnDefinition = "TEXT")
    private String strokeData;

    @Column(name = "stroke_type", length = 50)
    private String strokeType;

    @Column(name = "color", length = 50)
    private String color;

    @Column(name = "opacity")
    private Double opacity;

    @Column(name = "line_width")
    private Double lineWidth;

    @Column(name = "tool_type", length = 50)
    private String toolType;

    @Column(name = "layer_name", length = 100)
    private String layerName;

    @Column(name = "sort_order")
    private Integer sortOrder;

    @Column(name = "hidden", nullable = false)
    private Boolean hidden = false;

    @Column(name = "locked", nullable = false)
    private Boolean locked = false;
}
