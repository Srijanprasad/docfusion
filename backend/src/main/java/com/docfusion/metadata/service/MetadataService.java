package com.docfusion.metadata.service;

import com.docfusion.viewer.engine.PdfDocumentManager;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDDocumentInformation;
import org.apache.pdfbox.pdmodel.common.PDMetadata;
import org.apache.pdfbox.pdmodel.documentinterchange.logicalstructure.PDStructureTreeRoot;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class MetadataService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(MetadataService.class);

    private final PdfDocumentManager documentManager;

    public record DocumentMetadata(
            String title,
            String author,
            String subject,
            String keywords,
            String creator,
            String producer,
            Date creationDate,
            Date modificationDate,
            String pdfVersion,
            int pageCount,
            boolean encrypted,
            boolean hasSignature,
            boolean hasFormFields,
            boolean hasBookmarks,
            boolean hasAttachments,
            long fileSize,
            String fileName,
            List<String> fonts,
            List<String> embeddedFiles,
            Map<String, String> customMetadata
    ) {}

    public DocumentMetadata getMetadata(String filePath) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            PDDocumentInformation info = document.getDocumentInformation();
            java.io.File file = new java.io.File(filePath);

            List<String> fonts = new ArrayList<>();
            try {
                var pages = document.getDocumentCatalog().getPages();
                // Font extraction simplified
            } catch (Exception e) {
                // ignore font extraction errors
            }

            List<String> embeddedFiles = new ArrayList<>();
            try {
                var ef = document.getDocumentCatalog().getNames();
                if (ef != null && ef.getEmbeddedFiles() != null) {
                    ef.getEmbeddedFiles().getNames().forEach(
                            (name, f) -> embeddedFiles.add(name));
                }
            } catch (Exception e) {
                // ignore embedded file errors
            }

            Map<String, String> customMeta = new LinkedHashMap<>();
            for (String key : info.getMetadataKeys()) {
                String value = info.getCustomMetadataValue(key);
                if (value != null) {
                    customMeta.put(key, value);
                }
            }

            return new DocumentMetadata(
                    info.getTitle(), info.getAuthor(), info.getSubject(),
                    info.getKeywords(), info.getCreator(), info.getProducer(),
                    info.getCreationDate() != null ? info.getCreationDate().getTime() : null,
                    info.getModificationDate() != null ? info.getModificationDate().getTime() : null,
                    String.valueOf(document.getVersion()),
                    document.getNumberOfPages(),
                    document.isEncrypted(),
                    document.getSignatureFields().size() > 0,
                    document.getDocumentCatalog().getAcroForm() != null,
                    document.getDocumentCatalog().getDocumentOutline() != null,
                    embeddedFiles.size() > 0,
                    file.length(),
                    file.getName(),
                    fonts,
                    embeddedFiles,
                    customMeta
            );
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public void updateMetadata(String filePath, Map<String, String> metadata) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            PDDocumentInformation info = document.getDocumentInformation();
            metadata.forEach((key, value) -> {
                switch (key.toLowerCase()) {
                    case "title" -> info.setTitle(value);
                    case "author" -> info.setAuthor(value);
                    case "subject" -> info.setSubject(value);
                    case "keywords" -> info.setKeywords(value);
                    default -> info.setCustomMetadataValue(key, value);
                }
            });
            documentManager.saveDocument(filePath);
            log.info("Metadata updated for: {}", filePath);
        } finally {
            documentManager.closeDocument(filePath);
        }
    }
}
