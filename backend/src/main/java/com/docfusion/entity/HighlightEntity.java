package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "highlights", indexes = {
        @Index(name = "idx_highlight_document", columnList = "document_id"),
        @Index(name = "idx_highlight_user", columnList = "user_id"),
})
public class HighlightEntity extends BaseEntity {

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "page_number", nullable = false)
    private Integer pageNumber;

    @Column(name = "color", length = 20)
    private String color;

    @Column(name = "opacity")
    private Double opacity;

    @Lob
    @Column(name = "quad_points", columnDefinition = "TEXT")
    private String quadPoints;

    @Lob
    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Lob
    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "user_id", length = 36)
    private String userId;

    public HighlightEntity() {}

    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
    public Integer getPageNumber() { return pageNumber; }
    public void setPageNumber(Integer pageNumber) { this.pageNumber = pageNumber; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public Double getOpacity() { return opacity; }
    public void setOpacity(Double opacity) { this.opacity = opacity; }
    public String getQuadPoints() { return quadPoints; }
    public void setQuadPoints(String quadPoints) { this.quadPoints = quadPoints; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
}
