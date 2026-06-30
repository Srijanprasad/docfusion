package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "reading_statistics", indexes = {
        @Index(name = "idx_stats_document", columnList = "document_id"),
        @Index(name = "idx_stats_user", columnList = "user_id"),
})
public class ReadingStatisticsEntity extends BaseEntity {

    @Column(name = "document_id", nullable = false, length = 36)
    private String documentId;

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "session_start")
    private Instant sessionStart;

    @Column(name = "session_end")
    private Instant sessionEnd;

    @Column(name = "pages_read")
    private Integer pagesRead;

    @Column(name = "total_time_seconds")
    private Long totalTimeSeconds;

    public ReadingStatisticsEntity() {}

    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public Instant getSessionStart() { return sessionStart; }
    public void setSessionStart(Instant sessionStart) { this.sessionStart = sessionStart; }
    public Instant getSessionEnd() { return sessionEnd; }
    public void setSessionEnd(Instant sessionEnd) { this.sessionEnd = sessionEnd; }
    public Integer getPagesRead() { return pagesRead; }
    public void setPagesRead(Integer pagesRead) { this.pagesRead = pagesRead; }
    public Long getTotalTimeSeconds() { return totalTimeSeconds; }
    public void setTotalTimeSeconds(Long totalTimeSeconds) { this.totalTimeSeconds = totalTimeSeconds; }
}
