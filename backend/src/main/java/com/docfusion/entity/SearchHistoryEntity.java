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
@Table(name = "search_history", indexes = {
        @Index(name = "idx_search_document", columnList = "document_id"),
        @Index(name = "idx_search_user", columnList = "user_id"),
})
public class SearchHistoryEntity extends BaseEntity {

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "query", nullable = false, length = 500)
    private String query;

    @Column(name = "case_sensitive", nullable = false)
    private Boolean caseSensitive = false;

    @Column(name = "whole_word", nullable = false)
    private Boolean wholeWord = false;

    @Column(name = "use_regex", nullable = false)
    private Boolean useRegex = false;

    @Column(name = "result_count")
    private Integer resultCount;

    @Column(name = "searched_at", nullable = false)
    private Instant searchedAt;
}
