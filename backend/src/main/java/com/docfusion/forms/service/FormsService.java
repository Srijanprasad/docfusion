package com.docfusion.forms.service;

import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.PDAcroForm;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.pdmodel.interactive.form.PDNonTerminalField;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class FormsService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(FormsService.class);

    public record FormField(
            String name,
            String type,
            String value,
            String defaultValue,
            boolean required,
            boolean readOnly,
            List<String> options,
            float x,
            float y,
            float width,
            float height
    ) {}

    public List<FormField> getFormFields(PDDocument document) {
        PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
        if (acroForm == null) return List.of();

        List<FormField> fields = new ArrayList<>();
        try {
            for (PDField field : acroForm.getFields()) {
                fields.addAll(extractFields(field));
            }
        } catch (IOException e) {
            log.warn("Failed to extract form fields", e);
        }
        return fields;
    }

    public Map<String, String> getFormValues(PDDocument document) {
        PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
        if (acroForm == null) return Map.of();

        Map<String, String> values = new LinkedHashMap<>();
        try {
            for (PDField field : acroForm.getFields()) {
                extractFieldValues(field, values);
            }
        } catch (IOException e) {
            log.warn("Failed to extract form values", e);
        }
        return values;
    }

    public void setFormValues(PDDocument document, Map<String, String> values) {
        PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
        if (acroForm == null) return;

        try {
            acroForm.setNeedAppearances(true);
            for (Map.Entry<String, String> entry : values.entrySet()) {
                PDField field = acroForm.getField(entry.getKey());
                if (field != null) {
                    field.setValue(entry.getValue());
                }
            }
        } catch (IOException e) {
            log.warn("Failed to set form values", e);
        }
    }

    public void flattenForms(PDDocument document) {
        PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
        if (acroForm != null) {
            try {
                acroForm.flatten();
            } catch (IOException e) {
                log.warn("Failed to flatten forms", e);
            }
        }
    }

    public void resetForms(PDDocument document) {
        PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
        if (acroForm != null) {
            try {
                for (PDField field : acroForm.getFields()) {
                    field.setValue(field.getCOSObject().getString(COSName.DV));
                }
            } catch (IOException e) {
                log.warn("Failed to reset forms", e);
            }
        }
    }

    private List<FormField> extractFields(PDField field) throws IOException {
        List<FormField> result = new ArrayList<>();
        if (field instanceof PDNonTerminalField nonTerminal) {
            for (PDField child : nonTerminal.getChildren()) {
                result.addAll(extractFields(child));
            }
        } else {
            String type = field.getFieldType();
            List<String> options = field instanceof org.apache.pdfbox.pdmodel.interactive.form.PDListBox listBox
                    ? listBox.getOptions() : List.of();
            var widget = field.getWidgets().isEmpty() ? null : field.getWidgets().get(0);
            var rect = widget != null ? widget.getRectangle() : null;

            result.add(new FormField(
                    field.getFullyQualifiedName(),
                    type != null ? type : "TXT",
                    field.getValueAsString(),
                    field.getCOSObject().getString(COSName.DV),
                    field.isRequired(),
                    field.isReadOnly(),
                    options,
                    rect != null ? rect.getLowerLeftX() : 0,
                    rect != null ? rect.getLowerLeftY() : 0,
                    rect != null ? rect.getWidth() : 0,
                    rect != null ? rect.getHeight() : 0
            ));
        }
        return result;
    }

    private void extractFieldValues(PDField field, Map<String, String> values) throws IOException {
        if (field instanceof PDNonTerminalField nonTerminal) {
            for (PDField child : nonTerminal.getChildren()) {
                extractFieldValues(child, values);
            }
        } else {
            values.put(field.getFullyQualifiedName(), field.getValueAsString());
        }
    }
}
