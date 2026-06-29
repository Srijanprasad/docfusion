package com.docfusion.annotation.model;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "annotations_v2", indexes = {
        @Index(name = "idx_annotation_v2_doc", columnList = "documentId"),
        @Index(name = "idx_annotation_v2_page", columnList = "pageNumber"),
        @Index(name = "idx_annotation_v2_type", columnList = "annotationType"),
})
public class AnnotationEntity extends BaseEntity {

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;

    @Column(name = "annotation_type", nullable = false, length = 30)
    private String annotationType;

    @Column(name = "page_number", nullable = false)
    private int pageNumber;

    @Column(name = "x_position")
    private double xPosition;

    @Column(name = "y_position")
    private double yPosition;

    @Column(name = "width")
    private double width;

    @Column(name = "height")
    private double height;

    @Column(name = "rotation")
    private double rotation;

    @Column(name = "color", length = 20)
    private String color;

    @Column(name = "opacity")
    private double opacity;

    @Column(name = "line_width")
    private double lineWidth;

    @Column(name = "font_size")
    private double fontSize;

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
    private int sortOrder;

    @Column(name = "hidden")
    private boolean hidden;

    @Column(name = "locked")
    private boolean locked;

    @Column(name = "status", length = 20)
    private String status;

    @Lob
    @Column(name = "custom_properties", columnDefinition = "TEXT")
    private String customProperties;

    public AnnotationEntity() {}

    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getAnnotationType() { return annotationType; }
    public void setAnnotationType(String annotationType) { this.annotationType = annotationType; }
    public int getPageNumber() { return pageNumber; }
    public void setPageNumber(int pageNumber) { this.pageNumber = pageNumber; }
    public double getXPosition() { return xPosition; }
    public void setXPosition(double xPosition) { this.xPosition = xPosition; }
    public double getYPosition() { return yPosition; }
    public void setYPosition(double yPosition) { this.yPosition = yPosition; }
    public double getWidth() { return width; }
    public void setWidth(double width) { this.width = width; }
    public double getHeight() { return height; }
    public void setHeight(double height) { this.height = height; }
    public double getRotation() { return rotation; }
    public void setRotation(double rotation) { this.rotation = rotation; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public double getOpacity() { return opacity; }
    public void setOpacity(double opacity) { this.opacity = opacity; }
    public double getLineWidth() { return lineWidth; }
    public void setLineWidth(double lineWidth) { this.lineWidth = lineWidth; }
    public double getFontSize() { return fontSize; }
    public void setFontSize(double fontSize) { this.fontSize = fontSize; }
    public String getFontFamily() { return fontFamily; }
    public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getRichText() { return richText; }
    public void setRichText(String richText) { this.richText = richText; }
    public String getPageSnapshotPath() { return pageSnapshotPath; }
    public void setPageSnapshotPath(String pageSnapshotPath) { this.pageSnapshotPath = pageSnapshotPath; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public boolean isHidden() { return hidden; }
    public void setHidden(boolean hidden) { this.hidden = hidden; }
    public boolean isLocked() { return locked; }
    public void setLocked(boolean locked) { this.locked = locked; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCustomProperties() { return customProperties; }
    public void setCustomProperties(String customProperties) { this.customProperties = customProperties; }
}
