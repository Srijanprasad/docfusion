package com.docfusion.entity;

import com.docfusion.entity.base.BaseEntity;
import com.docfusion.entity.enums.DocumentStatus;
import com.docfusion.entity.enums.FileType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Entity
@Table(name = "documents", indexes = {
        @Index(name = "idx_document_user", columnList = "created_by"),
        @Index(name = "idx_document_status", columnList = "status"),
        @Index(name = "idx_document_file_type", columnList = "file_type"),
        @Index(name = "idx_document_hash", columnList = "sha256_hash"),
        @Index(name = "idx_document_name", columnList = "name")
})
public class Document extends BaseEntity {

    @Column(name = "name", nullable = false, length = 500)
    private String name;

    @Column(name = "original_name", nullable = false, length = 500)
    private String originalName;

    @Enumerated(EnumType.STRING)
    @Column(name = "file_type", nullable = false, length = 10)
    private FileType fileType;

    @Column(name = "file_path", nullable = false, length = 1000)
    private String filePath;

    @Column(name = "thumbnail_path", length = 1000)
    private String thumbnailPath;

    @Column(name = "file_size", nullable = false)
    private Long fileSize;

    @Column(name = "page_count")
    private Integer pageCount;

    @Column(name = "sha256_hash", length = 64)
    private String sha256Hash;

    @Column(name = "mime_type", length = 100)
    private String mimeType;

    @Column(name = "author", length = 255)
    private String author;

    @Column(name = "subject", length = 500)
    private String subject;

    @Lob
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "keywords", length = 1000)
    private String keywords;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private DocumentStatus status;

    @Column(name = "is_encrypted", nullable = false)
    private boolean encrypted;

    @Column(name = "is_ocr_processed", nullable = false)
    private boolean ocrProcessed;

    @Column(name = "is_favorite", nullable = false)
    private boolean favorite;

    @Column(name = "rating")
    private Integer rating;

    @Column(name = "total_reading_time")
    private Long totalReadingTime;

    @Column(name = "last_page_position")
    private Integer lastPagePosition;

    @Column(name = "last_read_at")
    private Instant lastReadAt;

    @Column(name = "read_count", nullable = false)
    private int readCount;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "document_metadata",
            joinColumns = @JoinColumn(name = "document_id"))
    @MapKeyColumn(name = "meta_key", length = 255)
    @Column(name = "meta_value", columnDefinition = "TEXT")
    private Map<String, String> metadata = new HashMap<>();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "document_tags",
            joinColumns = @JoinColumn(name = "document_id"))
    @Column(name = "tag", length = 50)
    private Set<String> tags = new HashSet<>();

    public Document() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getOriginalName() { return originalName; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }
    public FileType getFileType() { return fileType; }
    public void setFileType(FileType fileType) { this.fileType = fileType; }
    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }
    public String getThumbnailPath() { return thumbnailPath; }
    public void setThumbnailPath(String thumbnailPath) { this.thumbnailPath = thumbnailPath; }
    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }
    public Integer getPageCount() { return pageCount; }
    public void setPageCount(Integer pageCount) { this.pageCount = pageCount; }
    public String getSha256Hash() { return sha256Hash; }
    public void setSha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; }
    public String getMimeType() { return mimeType; }
    public void setMimeType(String mimeType) { this.mimeType = mimeType; }
    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getKeywords() { return keywords; }
    public void setKeywords(String keywords) { this.keywords = keywords; }
    public DocumentStatus getStatus() { return status; }
    public void setStatus(DocumentStatus status) { this.status = status; }
    public boolean isEncrypted() { return encrypted; }
    public void setEncrypted(boolean encrypted) { this.encrypted = encrypted; }
    public boolean isOcrProcessed() { return ocrProcessed; }
    public void setOcrProcessed(boolean ocrProcessed) { this.ocrProcessed = ocrProcessed; }
    public boolean isFavorite() { return favorite; }
    public void setFavorite(boolean favorite) { this.favorite = favorite; }
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    public Long getTotalReadingTime() { return totalReadingTime; }
    public void setTotalReadingTime(Long totalReadingTime) { this.totalReadingTime = totalReadingTime; }
    public Integer getLastPagePosition() { return lastPagePosition; }
    public void setLastPagePosition(Integer lastPagePosition) { this.lastPagePosition = lastPagePosition; }
    public Instant getLastReadAt() { return lastReadAt; }
    public void setLastReadAt(Instant lastReadAt) { this.lastReadAt = lastReadAt; }
    public int getReadCount() { return readCount; }
    public void setReadCount(int readCount) { this.readCount = readCount; }
    public Map<String, String> getMetadata() { return metadata; }
    public void setMetadata(Map<String, String> metadata) { this.metadata = metadata; }
    public Set<String> getTags() { return tags; }
    public void setTags(Set<String> tags) { this.tags = tags; }
}
