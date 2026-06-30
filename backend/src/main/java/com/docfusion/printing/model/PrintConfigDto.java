package com.docfusion.printing.model;

public record PrintConfigDto(
        String documentId,
        String printerName,
        int copies,
        boolean collate,
        String pageRange,
        int startPage,
        int endPage,
        String pageSize,
        String orientation,
        String scale,
        double customScale,
        Margins margins
) {
    public static Builder builder() {
        return new Builder();
    }

    public record Margins(double top, double bottom, double left, double right) {}

    public static class Builder {
        private String documentId;
        private String printerName;
        private int copies = 1;
        private boolean collate = true;
        private String pageRange = "ALL";
        private int startPage = 1;
        private int endPage = 1;
        private String pageSize = "A4";
        private String orientation = "PORTRAIT";
        private String scale = "FIT";
        private double customScale = 1.0;
        private Margins margins = new Margins(25.4, 25.4, 25.4, 25.4);

        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder printerName(String printerName) { this.printerName = printerName; return this; }
        public Builder copies(int copies) { this.copies = copies; return this; }
        public Builder collate(boolean collate) { this.collate = collate; return this; }
        public Builder pageRange(String pageRange) { this.pageRange = pageRange; return this; }
        public Builder startPage(int startPage) { this.startPage = startPage; return this; }
        public Builder endPage(int endPage) { this.endPage = endPage; return this; }
        public Builder pageSize(String pageSize) { this.pageSize = pageSize; return this; }
        public Builder orientation(String orientation) { this.orientation = orientation; return this; }
        public Builder scale(String scale) { this.scale = scale; return this; }
        public Builder customScale(double customScale) { this.customScale = customScale; return this; }
        public Builder margins(Margins margins) { this.margins = margins; return this; }

        public PrintConfigDto build() {
            return new PrintConfigDto(documentId, printerName, copies, collate, pageRange,
                    startPage, endPage, pageSize, orientation, scale, customScale, margins);
        }
    }
}
