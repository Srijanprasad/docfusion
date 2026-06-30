package com.docfusion.viewer.model;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record DocumentInfoDto(
        UUID id,
        String title,
        String author,
        String subject,
        String keywords,
        String creator,
        String producer,
        Instant creationDate,
        Instant modificationDate,
        int pageCount,
        String pdfVersion,
        long fileSize,
        boolean encrypted,
        boolean signable,
        String filePath,
        List<String> fonts,
        List<String> images,
        List<String> attachments,
        SecurityInfo security,
        Map<String, Boolean> permissions,
        List<SignatureInfo> digitalSignatures
) {
    public static Builder builder() {
        return new Builder();
    }

    public record SecurityInfo(
            String encryptionType,
            boolean hasPassword,
            boolean printAllowed,
            boolean modifyAllowed,
            boolean extractAllowed
    ) {}

    public record SignatureInfo(
            String signerName,
            Instant signingDate,
            String location,
            String reason,
            boolean valid
    ) {}

    public static class Builder {
        private UUID id = UUID.randomUUID();
        private String title;
        private String author;
        private String subject;
        private String keywords;
        private String creator;
        private String producer;
        private Instant creationDate;
        private Instant modificationDate;
        private int pageCount;
        private String pdfVersion;
        private long fileSize;
        private boolean encrypted;
        private boolean signable;
        private String filePath;
        private List<String> fonts = List.of();
        private List<String> images = List.of();
        private List<String> attachments = List.of();
        private SecurityInfo security;
        private Map<String, Boolean> permissions = Map.of();
        private List<SignatureInfo> digitalSignatures = List.of();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder title(String title) { this.title = title; return this; }
        public Builder author(String author) { this.author = author; return this; }
        public Builder subject(String subject) { this.subject = subject; return this; }
        public Builder keywords(String keywords) { this.keywords = keywords; return this; }
        public Builder creator(String creator) { this.creator = creator; return this; }
        public Builder producer(String producer) { this.producer = producer; return this; }
        public Builder creationDate(Instant creationDate) { this.creationDate = creationDate; return this; }
        public Builder modificationDate(Instant modificationDate) { this.modificationDate = modificationDate; return this; }
        public Builder pageCount(int pageCount) { this.pageCount = pageCount; return this; }
        public Builder pdfVersion(String pdfVersion) { this.pdfVersion = pdfVersion; return this; }
        public Builder fileSize(long fileSize) { this.fileSize = fileSize; return this; }
        public Builder encrypted(boolean encrypted) { this.encrypted = encrypted; return this; }
        public Builder signable(boolean signable) { this.signable = signable; return this; }
        public Builder filePath(String filePath) { this.filePath = filePath; return this; }
        public Builder fonts(List<String> fonts) { this.fonts = fonts; return this; }
        public Builder images(List<String> images) { this.images = images; return this; }
        public Builder attachments(List<String> attachments) { this.attachments = attachments; return this; }
        public Builder security(SecurityInfo security) { this.security = security; return this; }
        public Builder permissions(Map<String, Boolean> permissions) { this.permissions = permissions; return this; }
        public Builder digitalSignatures(List<SignatureInfo> digitalSignatures) { this.digitalSignatures = digitalSignatures; return this; }

        public DocumentInfoDto build() {
            return new DocumentInfoDto(id, title, author, subject, keywords, creator, producer,
                    creationDate, modificationDate, pageCount, pdfVersion, fileSize, encrypted,
                    signable, filePath, fonts, images, attachments, security, permissions,
                    digitalSignatures);
        }
    }
}
