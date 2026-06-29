package com.docfusion.controller;

import com.docfusion.annotation.model.AnnotationDto;
import com.docfusion.annotation.service.AnnotationService;
import com.docfusion.bookmark.model.BookmarkDto;
import com.docfusion.bookmark.service.BookmarkService;
import com.docfusion.comment.model.CommentDto;
import com.docfusion.comment.service.CommentService;
import com.docfusion.highlight.model.HighlightDto;
import com.docfusion.highlight.service.HighlightService;
import com.docfusion.metadata.service.MetadataService;
import com.docfusion.navigation.service.NavigationService;
import com.docfusion.printing.service.PrintingService;
import com.docfusion.search.engine.SearchEngine;
import com.docfusion.signature.service.SignatureService;
import com.docfusion.statistics.service.StatisticsService;
import com.docfusion.thumbnail.service.ThumbnailService;
import com.docfusion.undo.service.UndoRedoService;
import com.docfusion.viewer.engine.PdfDocumentManager;
import com.docfusion.viewer.page.PageManager;
import com.docfusion.viewer.render.PdfRenderer;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/viewer")
@RequiredArgsConstructor
public class ViewerController {

    private final PdfDocumentManager documentManager;
    private final PdfRenderer pdfRenderer;
    private final PageManager pageManager;
    private final ThumbnailService thumbnailService;
    private final AnnotationService annotationService;
    private final HighlightService highlightService;
    private final BookmarkService bookmarkService;
    private final CommentService commentService;
    private final SearchEngine searchEngine;
    private final NavigationService navigationService;
    private final UndoRedoService undoRedoService;
    private final StatisticsService statisticsService;
    private final MetadataService metadataService;
    private final PrintingService printingService;
    private final SignatureService signatureService;

    // ─── Document Management ─────────────────────────────────────────

    @PostMapping("/open")
    public ResponseEntity<?> openDocument(@RequestBody Map<String, String> request) {
        String filePath = request.get("filePath");
        String password = request.get("password");
        var document = documentManager.openDocument(filePath, password);
        var metadata = documentManager.getMetadata(filePath);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "pageCount", document.getNumberOfPages(),
                "metadata", metadata.orElse(null)
        ));
    }

    @PostMapping("/close")
    public ResponseEntity<?> closeDocument(@RequestBody Map<String, String> request) {
        documentManager.closeDocument(request.get("filePath"));
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveDocument(@RequestBody Map<String, String> request) {
        documentManager.saveDocument(request.get("filePath"),
                request.get("outputPath"));
        return ResponseEntity.ok(Map.of("success", true));
    }

    // ─── Page Rendering ───────────────────────────────────────────────

    @GetMapping("/page/render")
    public ResponseEntity<byte[]> renderPage(
            @RequestParam String filePath,
            @RequestParam int pageNumber,
            @RequestParam(defaultValue = "1.0") float scale) {
        byte[] imageData = pdfRenderer.renderPage(filePath, pageNumber, scale);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .header(HttpHeaders.CACHE_CONTROL, "max-age=3600")
                .body(imageData);
    }

    @GetMapping("/page/thumbnail")
    public ResponseEntity<byte[]> renderThumbnail(
            @RequestParam String filePath,
            @RequestParam int pageNumber) {
        byte[] imageData = thumbnailService.generateThumbnail(filePath, pageNumber);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .body(imageData);
    }

    @GetMapping("/page/dimensions")
    public ResponseEntity<?> getPageDimensions(
            @RequestParam String filePath,
            @RequestParam int pageNumber) {
        var dim = pdfRenderer.getPageDimension(filePath, pageNumber);
        return ResponseEntity.ok(Map.of(
                "width", dim.width(),
                "height", dim.height()
        ));
    }

    // ─── Page Management ──────────────────────────────────────────────

    @PostMapping("/pages/extract")
    public ResponseEntity<?> extractPages(@RequestBody Map<String, Object> request) {
        @SuppressWarnings("unchecked")
        List<Integer> pages = (List<Integer>) request.get("pageNumbers");
        var result = pageManager.extractPages(
                (String) request.get("filePath"),
                pages,
                (String) request.get("outputPath"));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/pages/delete")
    public ResponseEntity<?> deletePages(@RequestBody Map<String, Object> request) {
        @SuppressWarnings("unchecked")
        List<Integer> pages = (List<Integer>) request.get("pageNumbers");
        var result = pageManager.deletePages(
                (String) request.get("filePath"), pages);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/pages/rotate")
    public ResponseEntity<?> rotatePage(@RequestBody Map<String, Object> request) {
        var result = pageManager.rotatePage(
                (String) request.get("filePath"),
                (int) request.get("pageNumber"),
                (int) request.get("rotation"));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/pages/rotate-all")
    public ResponseEntity<?> rotateAllPages(@RequestBody Map<String, Object> request) {
        var result = pageManager.rotateAllPages(
                (String) request.get("filePath"),
                (int) request.get("rotation"));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/pages/insert-blank")
    public ResponseEntity<?> insertBlankPage(@RequestBody Map<String, Object> request) {
        var result = pageManager.insertBlankPage(
                (String) request.get("filePath"),
                (int) request.get("afterPage"),
                null);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/pages/duplicate")
    public ResponseEntity<?> duplicatePage(@RequestBody Map<String, Object> request) {
        var result = pageManager.duplicatePage(
                (String) request.get("filePath"),
                (int) request.get("pageNumber"));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/pages/move")
    public ResponseEntity<?> movePage(@RequestBody Map<String, Object> request) {
        var result = pageManager.movePage(
                (String) request.get("filePath"),
                (int) request.get("fromPage"),
                (int) request.get("toPage"));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/merge")
    public ResponseEntity<?> mergeDocuments(@RequestBody Map<String, Object> request) {
        @SuppressWarnings("unchecked")
        List<String> files = (List<String>) request.get("filePaths");
        String output = pageManager.mergeDocuments(files, (String) request.get("outputPath"));
        return ResponseEntity.ok(Map.of("outputPath", output));
    }

    @PostMapping("/split")
    public ResponseEntity<?> splitDocument(@RequestBody Map<String, String> request) {
        List<String> files = pageManager.splitDocument(
                request.get("filePath"),
                request.get("outputDir"));
        return ResponseEntity.ok(Map.of("files", files));
    }

    // ─── Annotations ──────────────────────────────────────────────────

    @GetMapping("/annotations")
    public ResponseEntity<List<AnnotationDto>> getAnnotations(
            @RequestParam String documentId,
            @RequestParam(required = false) Integer pageNumber) {
        return ResponseEntity.ok(annotationService.getAnnotations(documentId, pageNumber));
    }

    @PostMapping("/annotations")
    public ResponseEntity<AnnotationDto> createAnnotation(
            @RequestBody AnnotationDto annotation,
            Authentication auth) {
        return ResponseEntity.ok(annotationService.createAnnotation(annotation));
    }

    @PutMapping("/annotations/{id}")
    public ResponseEntity<AnnotationDto> updateAnnotation(
            @PathVariable String id,
            @RequestBody AnnotationDto annotation) {
        return ResponseEntity.ok(annotationService.updateAnnotation(id, annotation));
    }

    @DeleteMapping("/annotations/{id}")
    public ResponseEntity<?> deleteAnnotation(@PathVariable String id) {
        annotationService.deleteAnnotation(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Highlights ───────────────────────────────────────────────────

    @GetMapping("/highlights")
    public ResponseEntity<List<HighlightDto>> getHighlights(
            @RequestParam String documentId,
            @RequestParam(required = false) Integer pageNumber) {
        return ResponseEntity.ok(highlightService.getHighlights(documentId, pageNumber));
    }

    @PostMapping("/highlights")
    public ResponseEntity<HighlightDto> createHighlight(@RequestBody HighlightDto highlight) {
        return ResponseEntity.ok(highlightService.createHighlight(highlight));
    }

    @PutMapping("/highlights/{id}")
    public ResponseEntity<HighlightDto> updateHighlight(
            @PathVariable String id,
            @RequestBody HighlightDto highlight) {
        return ResponseEntity.ok(highlightService.updateHighlight(id, highlight));
    }

    @DeleteMapping("/highlights/{id}")
    public ResponseEntity<?> deleteHighlight(@PathVariable String id) {
        highlightService.deleteHighlight(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Bookmarks ────────────────────────────────────────────────────

    @GetMapping("/bookmarks")
    public ResponseEntity<List<BookmarkDto>> getBookmarks(
            @RequestParam String documentId) {
        return ResponseEntity.ok(bookmarkService.getBookmarks(documentId));
    }

    @PostMapping("/bookmarks")
    public ResponseEntity<BookmarkDto> createBookmark(@RequestBody BookmarkDto bookmark) {
        return ResponseEntity.ok(bookmarkService.createBookmark(bookmark));
    }

    @PutMapping("/bookmarks/{id}")
    public ResponseEntity<BookmarkDto> updateBookmark(
            @PathVariable String id,
            @RequestBody BookmarkDto bookmark) {
        return ResponseEntity.ok(bookmarkService.updateBookmark(id, bookmark));
    }

    @DeleteMapping("/bookmarks/{id}")
    public ResponseEntity<?> deleteBookmark(@PathVariable String id) {
        bookmarkService.deleteBookmark(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Comments ─────────────────────────────────────────────────────

    @GetMapping("/comments")
    public ResponseEntity<List<CommentDto>> getComments(
            @RequestParam String documentId,
            @RequestParam(required = false) Integer pageNumber) {
        return ResponseEntity.ok(commentService.getComments(documentId, pageNumber));
    }

    @PostMapping("/comments")
    public ResponseEntity<CommentDto> createComment(@RequestBody CommentDto comment) {
        return ResponseEntity.ok(commentService.createComment(comment));
    }

    @PutMapping("/comments/{id}")
    public ResponseEntity<CommentDto> updateComment(
            @PathVariable String id,
            @RequestBody CommentDto comment) {
        return ResponseEntity.ok(commentService.updateComment(id, comment));
    }

    @DeleteMapping("/comments/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable String id) {
        commentService.deleteComment(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Search ───────────────────────────────────────────────────────

    @GetMapping("/search")
    public ResponseEntity<?> search(@RequestParam String query,
                                    @RequestParam String documentId,
                                    @RequestParam(defaultValue = "false") boolean caseSensitive,
                                    @RequestParam(defaultValue = "false") boolean wholeWord,
                                    @RequestParam(defaultValue = "false") boolean regex) {
        var request = new SearchEngine.SearchRequest(
                query, caseSensitive, wholeWord, regex, documentId, null, null, 1000);
        var results = searchEngine.search(request);
        var counts = searchEngine.getMatchCountsPerPage(query, documentId);
        return ResponseEntity.ok(Map.of(
                "results", results,
                "matchCountsPerPage", counts,
                "totalResults", results.size()
        ));
    }

    // ─── Metadata ─────────────────────────────────────────────────────

    @GetMapping("/metadata")
    public ResponseEntity<?> getMetadata(@RequestParam String filePath) {
        var metadata = metadataService.getMetadata(filePath);
        return ResponseEntity.ok(metadata);
    }

    @PutMapping("/metadata")
    public ResponseEntity<?> updateMetadata(@RequestBody Map<String, Object> request) {
        @SuppressWarnings("unchecked")
        Map<String, String> metadata = (Map<String, String>) request.get("metadata");
        metadataService.updateMetadata((String) request.get("filePath"), metadata);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // ─── Navigation ───────────────────────────────────────────────────

    @PostMapping("/navigate")
    public ResponseEntity<?> navigate(@RequestBody Map<String, Object> request) {
        String docId = (String) request.get("documentId");
        int page = (int) request.get("pageNumber");
        navigationService.navigateToPage(docId, page);
        return ResponseEntity.ok(Map.of("success", true, "page", page));
    }

    @PostMapping("/navigate/back")
    public ResponseEntity<?> goBack(@RequestBody Map<String, String> request) {
        var page = navigationService.goBack(request.get("documentId"));
        return ResponseEntity.ok(Map.of("page", page.orElse(null)));
    }

    @PostMapping("/navigate/forward")
    public ResponseEntity<?> goForward(@RequestBody Map<String, String> request) {
        var page = navigationService.goForward(request.get("documentId"));
        return ResponseEntity.ok(Map.of("page", page.orElse(null)));
    }

    // ─── Undo/Redo ────────────────────────────────────────────────────

    @PostMapping("/undo")
    public ResponseEntity<?> undo(@RequestBody Map<String, String> request) {
        var action = undoRedoService.undo(request.get("documentId"));
        return ResponseEntity.ok(Map.of("action", action.orElse(null)));
    }

    @PostMapping("/redo")
    public ResponseEntity<?> redo(@RequestBody Map<String, String> request) {
        var action = undoRedoService.redo(request.get("documentId"));
        return ResponseEntity.ok(Map.of("action", action.orElse(null)));
    }

    // ─── Statistics ───────────────────────────────────────────────────

    @GetMapping("/statistics/{documentId}")
    public ResponseEntity<?> getStatistics(@PathVariable String documentId) {
        return ResponseEntity.ok(statisticsService.getStats(documentId));
    }

    @GetMapping("/statistics")
    public ResponseEntity<?> getAllStatistics() {
        return ResponseEntity.ok(statisticsService.getAllStats());
    }

    // ─── Printing ─────────────────────────────────────────────────────

    @GetMapping("/print/printers")
    public ResponseEntity<List<String>> getPrinters() {
        return ResponseEntity.ok(printingService.getAvailablePrinters());
    }

    @PostMapping("/print")
    public ResponseEntity<?> printDocument(@RequestBody PrintingService.PrintJobConfig config) {
        boolean success = printingService.print(config);
        return ResponseEntity.ok(Map.of("success", success));
    }

    // ─── Signatures ───────────────────────────────────────────────────

    @PostMapping("/signatures")
    public ResponseEntity<?> saveSignature(@RequestBody Map<String, String> request) {
        var sig = signatureService.saveSignature(
                request.get("userId"), request.get("name"),
                request.get("type"), request.get("imageData"));
        return ResponseEntity.ok(sig);
    }

    @GetMapping("/signatures")
    public ResponseEntity<?> getUserSignatures(@RequestParam String userId) {
        return ResponseEntity.ok(signatureService.getUserSignatures(userId));
    }

    @DeleteMapping("/signatures/{id}")
    public ResponseEntity<?> deleteSignature(@PathVariable String id) {
        signatureService.deleteSignature(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Document Info ────────────────────────────────────────────────

    @GetMapping("/info")
    public ResponseEntity<?> getDocumentInfo(@RequestParam String filePath) {
        var metadata = documentManager.getMetadata(filePath);
        return ResponseEntity.ok(Map.of(
                "metadata", metadata.orElse(null),
                "isModified", documentManager.isDocumentModified(filePath),
                "isOpen", documentManager.isDocumentOpen(filePath)
        ));
    }
}
