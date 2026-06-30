package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "annotations", indexes = {
        @Index(name = "idx_annotation_user_doc", columnList = "user_id, document_id"),
        @Index(name = "idx_annotation_type", columnList = "annotation_type"),
        @Index(name = "idx_annotation_page", columnList = "page_number"),
})
public class Annotation extends BaseEntity {

    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "annotation_type", nullable = false, length = 30)
    private String annotationType;

    @Column(name = "page_number", nullable = false)
    private Integer pageNumber;

    @Column(name = "x_position")
    private Double xPosition;

    @Column(name = "y_position")
    private Double yPosition;

    @Column(name = "width")
    private Double width;

    @Column(name = "height")
    private Double height;

    @Column(name = "rotation")
    private Double rotation;

    @Column(name = "color", length = 20)
    private String color;

    @Column(name = "opacity")
    private Double opacity;

    @Column(name = "line_width")
    private Double lineWidth;

    @Column(name = "font_size")
    private Double fontSize;

    @Column(name = "font_family", length = 100)
    private String fontFamily;

    @Lob
    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Lob
    @Column(name = "rich_text", columnDefinition = "TEXT")
    private String richText;

    @Column(name = "page_snapshot_path", length = 1000)
    private String pageSnapshotPath;

    @Column(name = "sort_order")
    private Integer sortOrder;

    @Column(name = "hidden", nullable = false)
    private boolean hidden;

    @Column(name = "locked", nullable = false)
    private boolean locked;

    @Column(name = "status", length = 20)
    private String status;

    public Annotation() {}

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
    public String getAnnotationType() { return annotationType; }
    public void setAnnotationType(String annotationType) { this.annotationType = annotationType; }
    public Integer getPageNumber() { return pageNumber; }
    public void setPageNumber(Integer pageNumber) { this.pageNumber = pageNumber; }
    public Double getXPosition() { return xPosition; }
    public void setXPosition(Double xPosition) { this.xPosition = xPosition; }
    public Double getYPosition() { return yPosition; }
    public void setYPosition(Double yPosition) { this.yPosition = yPosition; }
    public Double getWidth() { return width; }
    public void setWidth(Double width) { this.width = width; }
    public Double getHeight() { return height; }
    public void setHeight(Double height) { this.height = height; }
    public Double getRotation() { return rotation; }
    public void setRotation(Double rotation) { this.rotation = rotation; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public Double getOpacity() { return opacity; }
    public void setOpacity(Double opacity) { this.opacity = opacity; }
    public Double getLineWidth() { return lineWidth; }
    public void setLineWidth(Double lineWidth) { this.lineWidth = lineWidth; }
    public Double getFontSize() { return fontSize; }
    public void setFontSize(Double fontSize) { this.fontSize = fontSize; }
    public String getFontFamily() { return fontFamily; }
    public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getRichText() { return richText; }
    public void setRichText(String richText) { this.richText = richText; }
    public String getPageSnapshotPath() { return pageSnapshotPath; }
    public void setPageSnapshotPath(String pageSnapshotPath) { this.pageSnapshotPath = pageSnapshotPath; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public boolean isHidden() { return hidden; }
    public void setHidden(boolean hidden) { this.hidden = hidden; }
    public boolean isLocked() { return locked; }
    public void setLocked(boolean locked) { this.locked = locked; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
