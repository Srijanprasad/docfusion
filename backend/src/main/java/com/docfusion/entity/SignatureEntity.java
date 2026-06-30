package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "signatures", indexes = {
        @Index(name = "idx_signature_user", columnList = "user_id"),
})
public class SignatureEntity extends BaseEntity {

    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;

    @Column(name = "label", length = 255)
    private String label;

    @Lob
    @Column(name = "signature_data", columnDefinition = "TEXT")
    private String signatureData;

    @Column(name = "type", nullable = false, length = 20)
    private String type;

    @Column(name = "page_number")
    private Integer pageNumber;

    @Column(name = "document_id", length = 36)
    private String documentId;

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

    @Column(name = "opacity")
    private Double opacity;

    public SignatureEntity() {}

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getSignatureData() { return signatureData; }
    public void setSignatureData(String signatureData) { this.signatureData = signatureData; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Integer getPageNumber() { return pageNumber; }
    public void setPageNumber(Integer pageNumber) { this.pageNumber = pageNumber; }
    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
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
    public Double getOpacity() { return opacity; }
    public void setOpacity(Double opacity) { this.opacity = opacity; }
}
