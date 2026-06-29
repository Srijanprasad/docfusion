package com.docfusion.viewer.page;

import com.docfusion.exception.FileProcessingException;
import com.docfusion.viewer.engine.PdfDocumentManager;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.multipdf.PDFMergerUtility;
import org.apache.pdfbox.multipdf.PageExtractor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class PageManager {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PageManager.class);

    private final PdfDocumentManager documentManager;

    public record PageOperationResult(
            String documentId,
            int totalPages,
            List<Integer> affectedPages,
            boolean success,
            String message
    ) {}

    public PageOperationResult extractPages(String filePath, List<Integer> pageNumbers, String outputPath) {
        try (PDDocument sourceDocument = documentManager.openDocument(filePath);
             PDDocument newDocument = new PDDocument()) {

            for (int pageNum : pageNumbers) {
                if (pageNum >= 1 && pageNum <= sourceDocument.getNumberOfPages()) {
                    newDocument.addPage(sourceDocument.getPage(pageNum - 1));
                }
            }
            newDocument.save(outputPath);
            log.info("Extracted {} pages to: {}", pageNumbers.size(), outputPath);

            return new PageOperationResult(filePath, newDocument.getNumberOfPages(),
                    pageNumbers, true, "Pages extracted successfully");
        } catch (IOException e) {
            throw new FileProcessingException("Failed to extract pages", filePath,
                    "PAGE_EXTRACT_ERROR", e);
        }
    }

    public PageOperationResult deletePages(String filePath, List<Integer> pageNumbers) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            List<Integer> sortedPages = pageNumbers.stream()
                    .sorted(java.util.Comparator.reverseOrder())
                    .toList();

            for (int pageNum : sortedPages) {
                if (pageNum >= 1 && pageNum <= document.getNumberOfPages()) {
                    document.removePage(pageNum - 1);
                }
            }
            documentManager.saveDocument(filePath);
            log.info("Deleted {} pages from: {}", pageNumbers.size(), filePath);

            return new PageOperationResult(filePath, document.getNumberOfPages(),
                    pageNumbers, true, "Pages deleted successfully");
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public PageOperationResult rotatePage(String filePath, int pageNumber, int rotation) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            if (pageNumber >= 1 && pageNumber <= document.getNumberOfPages()) {
                PDPage page = document.getPage(pageNumber - 1);
                int currentRotation = page.getRotation();
                page.setRotation((currentRotation + rotation) % 360);
                documentManager.saveDocument(filePath);
                log.info("Rotated page {} by {} degrees", pageNumber, rotation);
            }
            return new PageOperationResult(filePath, document.getNumberOfPages(),
                    List.of(pageNumber), true, "Page rotated successfully");
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public PageOperationResult rotateAllPages(String filePath, int rotation) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            for (PDPage page : document.getPages()) {
                int currentRotation = page.getRotation();
                page.setRotation((currentRotation + rotation) % 360);
            }
            documentManager.saveDocument(filePath);
            log.info("Rotated all pages by {} degrees", rotation);
            return new PageOperationResult(filePath, document.getNumberOfPages(),
                    List.of(), true, "All pages rotated successfully");
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public PageOperationResult insertBlankPage(String filePath, int afterPage, PDRectangle pageSize) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            PDPage blankPage = new PDPage(pageSize != null ? pageSize : PDRectangle.A4);
            int insertIndex = Math.min(afterPage, document.getNumberOfPages());
            document.addPage(blankPage);
            log.info("Inserted blank page after page {}", afterPage);
            documentManager.saveDocument(filePath);
            return new PageOperationResult(filePath, document.getNumberOfPages(),
                    List.of(insertIndex + 1), true, "Blank page inserted");
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public PageOperationResult insertImagePage(String filePath, int afterPage, String imagePath) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            BufferedImage image = ImageIO.read(new File(imagePath));
            if (image == null) {
                throw new FileProcessingException("Unsupported image format", imagePath,
                        "UNSUPPORTED_IMAGE");
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "PNG", baos);

            PDPage page = new PDPage(new PDRectangle(image.getWidth(), image.getHeight()));
            PDImageXObject pdImage = PDImageXObject.createFromFile(imagePath, document);
            int insertIndex = Math.min(afterPage, document.getNumberOfPages());

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                contentStream.drawImage(pdImage, 0, 0, page.getMediaBox().getWidth(), page.getMediaBox().getHeight());
            }

            document.addPage(page);
            documentManager.saveDocument(filePath);
            log.info("Inserted image page from: {}", imagePath);
            return new PageOperationResult(filePath, document.getNumberOfPages(),
                    List.of(insertIndex + 1), true, "Image page inserted");
        } catch (IOException e) {
            throw new FileProcessingException("Failed to insert image page", imagePath,
                    "IMAGE_INSERT_ERROR", e);
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public PageOperationResult duplicatePage(String filePath, int pageNumber) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            if (pageNumber >= 1 && pageNumber <= document.getNumberOfPages()) {
                PDPage sourcePage = document.getPage(pageNumber - 1);
                PDPage duplicatePage = new PDPage(sourcePage.getMediaBox());
                duplicatePage.setRotation(sourcePage.getRotation());
                document.addPage(duplicatePage);
                documentManager.saveDocument(filePath);
                log.info("Duplicated page {}", pageNumber);
            }
            return new PageOperationResult(filePath, document.getNumberOfPages(),
                    List.of(pageNumber), true, "Page duplicated");
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public PageOperationResult movePage(String filePath, int fromPage, int toPage) {
        PDDocument document = documentManager.openDocument(filePath);
        try {
            PDPage page = document.getPage(fromPage - 1);
            document.removePage(fromPage - 1);
            int insertIndex = toPage > fromPage ? toPage - 1 : toPage;
            document.addPage(page);
            documentManager.saveDocument(filePath);
            log.info("Moved page from {} to {}", fromPage, toPage);
            return new PageOperationResult(filePath, document.getNumberOfPages(),
                    List.of(fromPage, toPage), true, "Page moved");
        } finally {
            documentManager.closeDocument(filePath);
        }
    }

    public String mergeDocuments(List<String> filePaths, String outputPath) {
        PDFMergerUtility merger = new PDFMergerUtility();
        merger.setDestinationFileName(outputPath);

        try {
            for (String path : filePaths) {
                merger.addSource(new File(path));
            }
            merger.mergeDocuments(null);
            log.info("Merged {} documents into: {}", filePaths.size(), outputPath);
            return outputPath;
        } catch (IOException e) {
            throw new FileProcessingException("Failed to merge documents", outputPath,
                    "MERGE_ERROR", e);
        }
    }

    public List<String> splitDocument(String filePath, String outputDir) {
        PDDocument document = documentManager.openDocument(filePath);
        List<String> outputFiles = new ArrayList<>();
        try {
            String baseName = new File(filePath).getName();
            if (baseName.contains(".")) {
                baseName = baseName.substring(0, baseName.lastIndexOf('.'));
            }

            for (int i = 0; i < document.getNumberOfPages(); i++) {
                try (PDDocument singlePageDoc = new PDDocument()) {
                    singlePageDoc.addPage(document.getPage(i));
                    String outputFile = outputDir + File.separator + baseName + "_page_" + (i + 1) + ".pdf";
                    singlePageDoc.save(outputFile);
                    outputFiles.add(outputFile);
                }
            }
            log.info("Split document into {} pages", outputFiles.size());
            return outputFiles;
        } catch (IOException e) {
            throw new FileProcessingException("Failed to split document", filePath,
                    "SPLIT_ERROR", e);
        } finally {
            documentManager.closeDocument(filePath);
        }
    }
}
