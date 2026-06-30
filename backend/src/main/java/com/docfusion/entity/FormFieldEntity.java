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
@Table(name = "form_fields", indexes = {
        @Index(name = "idx_form_field_document", columnList = "document_id"),
        @Index(name = "idx_form_field_user", columnList = "user_id"),
})
public class FormFieldEntity extends BaseEntity {

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "page_number", nullable = false)
    private Integer pageNumber;

    @Column(name = "field_name", nullable = false, length = 255)
    private String fieldName;

    @Column(name = "field_type", nullable = false, length = 50)
    private String fieldType;

    @Lob
    @Column(name = "field_value", columnDefinition = "TEXT")
    private String fieldValue;

    @Lob
    @Column(name = "default_value", columnDefinition = "TEXT")
    private String defaultValue;

    @Column(name = "x_position")
    private Double xPosition;

    @Column(name = "y_position")
    private Double yPosition;

    @Column(name = "width")
    private Double width;

    @Column(name = "height")
    private Double height;

    @Column(name = "required", nullable = false)
    private Boolean required = false;

    @Column(name = "read_only", nullable = false)
    private Boolean readOnly = false;

    @Lob
    @Column(name = "options", columnDefinition = "TEXT")
    private String options;

    @Column(name = "export_value", length = 255)
    private String exportValue;
}
