package com.docfusion.viewer.engine;

import com.docfusion.exception.FileProcessingException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDDocumentInformation;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.StandardDecryptionMaterial;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PdfDocumentManager {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PdfDocumentManager.class);

    private final Map<String, PDDocument> openDocuments = new ConcurrentHashMap<>();
    private final Map<String, ReentrantReadWriteLock> documentLocks = new ConcurrentHashMap<>();
    private final Map<String, DocumentMetadata> documentMetadata = new ConcurrentHashMap<>();
    private final Map<String, Instant> documentOpenTimes = new ConcurrentHashMap<>();

    private static final int MAX_OPEN_DOCUMENTS = 50;
    private static final long DOCUMENT_TIMEOUT_MS = 3_600_000;

    public record DocumentMetadata(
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
            boolean encrypted,
            boolean signable,
            long fileSize,
            String filePath
    ) {}

    public PDDocument openDocument(String filePath) {
        return openDocument(filePath, null);
    }

    public PDDocument openDocument(String filePath, String password) {
        String documentKey = normalizePath(filePath);

        PDDocument existing = openDocuments.get(documentKey);
        if (existing != null && !existing.getDocument().isClosed()) {
            log.debug("Returning cached document: {}", filePath);
            return existing;
        }

        try {
            File file = new File(filePath);
            if (!file.exists()) {
                throw new FileProcessingException("Document not found: " + filePath,
                        filePath, "DOCUMENT_NOT_FOUND");
            }

            PDDocument document;
            if (password != null && !password.isEmpty()) {
                document = Loader.loadPDF(file, password);
            } else {
                document = Loader.loadPDF(file);
            }

            String key = normalizePath(filePath);
            openDocuments.put(key, document);
            documentLocks.put(key, new ReentrantReadWriteLock());
            documentMetadata.put(key, extractMetadata(document, filePath));
            documentOpenTimes.put(key, Instant.now());

            enforceDocumentLimit();
            log.info("Document opened: {} ({} pages, {} KB)",
                    filePath, document.getNumberOfPages(), file.length() / 1024);

            return document;
        } catch (IOException e) {
            throw new FileProcessingException("Failed to open document: " + filePath,
                    filePath, "DOCUMENT_OPEN_ERROR", e);
        }
    }

    public PDDocument openDocumentFromBytes(byte[] data, String documentId) {
        try {
            PDDocument document = Loader.loadPDF(data);
            String key = "bytes:" + documentId;
            openDocuments.put(key, document);
            documentLocks.put(key, new ReentrantReadWriteLock());
            documentMetadata.put(key, extractMetadata(document, "memory:" + documentId));
            documentOpenTimes.put(key, Instant.now());
            enforceDocumentLimit();
            return document;
        } catch (IOException e) {
            throw new FileProcessingException("Failed to load PDF from bytes",
                    documentId, "PDF_LOAD_ERROR", e);
        }
    }

    public void closeDocument(String filePath) {
        String key = normalizePath(filePath);
        PDDocument document = openDocuments.remove(key);
        if (document != null) {
            try {
                document.close();
                log.info("Document closed: {}", filePath);
            } catch (IOException e) {
                log.warn("Error closing document: {}", filePath, e);
            }
        }
        documentLocks.remove(key);
        documentMetadata.remove(key);
        documentOpenTimes.remove(key);
    }

    public void closeDocumentByKey(String documentKey) {
        PDDocument document = openDocuments.remove(documentKey);
        if (document != null) {
            try {
                document.close();
            } catch (IOException e) {
                log.warn("Error closing document: {}", documentKey, e);
            }
        }
        documentLocks.remove(documentKey);
        documentMetadata.remove(documentKey);
        documentOpenTimes.remove(documentKey);
    }

    public ReentrantReadWriteLock getLock(String filePath) {
        return documentLocks.get(normalizePath(filePath));
    }

    public Optional<DocumentMetadata> getMetadata(String filePath) {
        return Optional.ofNullable(documentMetadata.get(normalizePath(filePath)));
    }

    public int getPageCount(String filePath) {
        return getMetadata(filePath)
                .map(DocumentMetadata::pageCount)
                .orElse(0);
    }

    public String extractText(String filePath) {
        PDDocument document = openDocuments.get(normalizePath(filePath));
        if (document == null) {
            throw new FileProcessingException("Document not open: " + filePath,
                    filePath, "DOCUMENT_NOT_OPEN");
        }
        try {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        } catch (IOException e) {
            throw new FileProcessingException("Failed to extract text", filePath,
                    "TEXT_EXTRACTION_ERROR", e);
        }
    }

    public String extractTextFromPage(String filePath, int pageNumber) {
        PDDocument document = openDocuments.get(normalizePath(filePath));
        if (document == null) return "";
        try {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setStartPage(pageNumber);
            stripper.setEndPage(pageNumber);
            return stripper.getText(document);
        } catch (IOException e) {
            log.warn("Failed to extract text from page {}: {}", pageNumber, e.getMessage());
            return "";
        }
    }

    public boolean isDocumentOpen(String filePath) {
        PDDocument doc = openDocuments.get(normalizePath(filePath));
        return doc != null && !doc.getDocument().isClosed();
    }

    public boolean isDocumentModified(String filePath) {
        DocumentMetadata meta = documentMetadata.get(normalizePath(filePath));
        if (meta == null) return false;
        File file = new File(meta.filePath());
        return file.exists() && file.lastModified() > meta.creationDate().toEpochMilli();
    }

    public void saveDocument(String filePath) {
        saveDocument(filePath, null);
    }

    public void saveDocument(String filePath, String outputPath) {
        String key = normalizePath(filePath);
        PDDocument document = openDocuments.get(key);
        if (document == null) {
            throw new FileProcessingException("Document not open: " + filePath,
                    filePath, "DOCUMENT_NOT_OPEN");
        }
        String savePath = outputPath != null ? outputPath : filePath;
        try {
            document.save(savePath);
            log.info("Document saved: {}", savePath);
        } catch (IOException e) {
            throw new FileProcessingException("Failed to save document", savePath,
                    "DOCUMENT_SAVE_ERROR", e);
        }
    }

    @Async
    public void saveDocumentAsync(String filePath) {
        saveDocument(filePath);
    }

    private DocumentMetadata extractMetadata(PDDocument document, String filePath) {
        PDDocumentInformation info = document.getDocumentInformation();
        File file = new File(filePath);

        String title = info.getTitle() != null ? info.getTitle() : file.getName();
        String author = info.getAuthor() != null ? info.getAuthor() : "";
        String subject = info.getSubject() != null ? info.getSubject() : "";
        String keywords = info.getKeywords() != null ? info.getKeywords() : "";
        String creator = info.getCreator() != null ? info.getCreator() : "";
        String producer = info.getProducer() != null ? info.getProducer() : "";

        java.util.Calendar creationCal = info.getCreationDate();
        java.util.Calendar modificationCal = info.getModificationDate();

        return new DocumentMetadata(
                title, author, subject, keywords, creator, producer,
                creationCal != null ? creationCal.toInstant() : Instant.now(),
                modificationCal != null ? modificationCal.toInstant() : Instant.now(),
                document.getNumberOfPages(),
                String.valueOf(document.getVersion()),
                document.isEncrypted(),
                document.getSignatureFields().size() > 0,
                file.exists() ? file.length() : 0,
                filePath
        );
    }

    private void enforceDocumentLimit() {
        if (openDocuments.size() > MAX_OPEN_DOCUMENTS) {
            openDocuments.entrySet().stream()
                    .filter(entry -> {
                        Instant openTime = documentOpenTimes.get(entry.getKey());
                        return openTime != null &&
                                java.time.Duration.between(openTime, Instant.now()).toMillis() > DOCUMENT_TIMEOUT_MS;
                    })
                    .findFirst()
                    .ifPresent(entry -> {
                        log.info("Closing stale document: {}", entry.getKey());
                        closeDocumentByKey(entry.getKey());
                    });
        }
    }

    public void closeAllDocuments() {
        openDocuments.forEach((key, doc) -> {
            try {
                doc.close();
            } catch (IOException e) {
                log.warn("Error closing document: {}", key, e);
            }
        });
        openDocuments.clear();
        documentLocks.clear();
        documentMetadata.clear();
        documentOpenTimes.clear();
        log.info("All documents closed");
    }

    private String normalizePath(String filePath) {
        try {
            return Path.of(filePath).toAbsolutePath().normalize().toString();
        } catch (Exception e) {
            return filePath;
        }
    }
}
