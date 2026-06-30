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

@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "page_labels", indexes = {
        @Index(name = "idx_page_label_document", columnList = "document_id"),
        @Index(name = "idx_page_label_user", columnList = "user_id"),
})
public class PageLabelEntity extends BaseEntity {

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "page_number", nullable = false)
    private Integer pageNumber;

    @Column(name = "label", nullable = false, length = 255)
    private String label;

    @Column(name = "numbering_style", length = 20)
    private String numberingStyle;

    @Column(name = "prefix", length = 100)
    private String prefix;

    @Column(name = "suffix", length = 100)
    private String suffix;

    @Column(name = "start_value")
    private Integer startValue;
}
