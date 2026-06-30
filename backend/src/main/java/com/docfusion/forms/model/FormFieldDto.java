package com.docfusion.forms.model;

import java.util.List;
import java.util.UUID;

public record FormFieldDto(
        UUID id,
        String documentId,
        int pageNumber,
        String fieldName,
        String fieldType,
        String fieldValue,
        String defaultValue,
        double xPosition,
        double yPosition,
        double width,
        double height,
        boolean required,
        boolean readOnly,
        List<String> options,
        String exportValue
) {
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private UUID id = UUID.randomUUID();
        private String documentId;
        private int pageNumber;
        private String fieldName;
        private String fieldType;
        private String fieldValue;
        private String defaultValue;
        private double xPosition;
        private double yPosition;
        private double width;
        private double height;
        private boolean required;
        private boolean readOnly;
        private List<String> options = List.of();
        private String exportValue;

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder pageNumber(int pageNumber) { this.pageNumber = pageNumber; return this; }
        public Builder fieldName(String fieldName) { this.fieldName = fieldName; return this; }
        public Builder fieldType(String fieldType) { this.fieldType = fieldType; return this; }
        public Builder fieldValue(String fieldValue) { this.fieldValue = fieldValue; return this; }
        public Builder defaultValue(String defaultValue) { this.defaultValue = defaultValue; return this; }
        public Builder xPosition(double xPosition) { this.xPosition = xPosition; return this; }
        public Builder yPosition(double yPosition) { this.yPosition = yPosition; return this; }
        public Builder width(double width) { this.width = width; return this; }
        public Builder height(double height) { this.height = height; return this; }
        public Builder required(boolean required) { this.required = required; return this; }
        public Builder readOnly(boolean readOnly) { this.readOnly = readOnly; return this; }
        public Builder options(List<String> options) { this.options = options; return this; }
        public Builder exportValue(String exportValue) { this.exportValue = exportValue; return this; }

        public FormFieldDto build() {
            return new FormFieldDto(id, documentId, pageNumber, fieldName, fieldType, fieldValue,
                    defaultValue, xPosition, yPosition, width, height, required, readOnly,
                    options, exportValue);
        }
    }
}
