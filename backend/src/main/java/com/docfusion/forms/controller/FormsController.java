package com.docfusion.forms.controller;

import com.docfusion.entity.Document;
import com.docfusion.exception.ResourceNotFoundException;
import com.docfusion.forms.service.FormsService;
import com.docfusion.repository.DocumentRepository;
import com.docfusion.viewer.engine.PdfDocumentManager;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/forms")
@RequiredArgsConstructor
public class FormsController {

    private final FormsService formsService;
    private final PdfDocumentManager documentManager;
    private final DocumentRepository documentRepository;

    @GetMapping("/{documentId}")
    public ResponseEntity<?> getFormFields(@PathVariable String documentId) {
        Document doc = findDocument(documentId);
        PDDocument pdDoc = documentManager.openDocument(doc.getFilePath());
        return ResponseEntity.ok(formsService.getFormFields(pdDoc));
    }

    @PostMapping("/{documentId}/save")
    public ResponseEntity<?> saveForm(@PathVariable String documentId,
                                      @RequestBody Map<String, String> values) {
        Document doc = findDocument(documentId);
        PDDocument pdDoc = documentManager.openDocument(doc.getFilePath());
        formsService.setFormValues(pdDoc, values);
        documentManager.saveDocument(doc.getFilePath());
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/{documentId}/reset")
    public ResponseEntity<?> resetForm(@PathVariable String documentId) {
        Document doc = findDocument(documentId);
        PDDocument pdDoc = documentManager.openDocument(doc.getFilePath());
        formsService.resetForms(pdDoc);
        documentManager.saveDocument(doc.getFilePath());
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/{documentId}/flatten")
    public ResponseEntity<?> flattenForm(@PathVariable String documentId) {
        Document doc = findDocument(documentId);
        PDDocument pdDoc = documentManager.openDocument(doc.getFilePath());
        formsService.flattenForms(pdDoc);
        documentManager.saveDocument(doc.getFilePath());
        return ResponseEntity.ok(Map.of("success", true));
    }

    private Document findDocument(String documentId) {
        return documentRepository.findById(UUID.fromString(documentId))
                .orElseThrow(() -> new ResourceNotFoundException("Document", "id", documentId));
    }
}
