package com.docfusion.viewer.model;

public record ViewerStateDto(
        String documentId,
        int currentPage,
        int totalPages,
        double zoomLevel,
        int rotation,
        String viewMode,
        String readingMode,
        String theme,
        boolean sidebarOpen,
        String sidebarTab,
        int sidebarWidth,
        boolean fullscreen,
        double scrollPositionX,
        double scrollPositionY,
        int windowWidth,
        int windowHeight
) {
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private String documentId;
        private int currentPage = 1;
        private int totalPages;
        private double zoomLevel = 1.0;
        private int rotation;
        private String viewMode = "SINGLE_PAGE";
        private String readingMode = "SCROLL";
        private String theme = "LIGHT";
        private boolean sidebarOpen = true;
        private String sidebarTab = "THUMBNAILS";
        private int sidebarWidth = 260;
        private boolean fullscreen;
        private double scrollPositionX;
        private double scrollPositionY;
        private int windowWidth;
        private int windowHeight;

        public Builder documentId(String documentId) { this.documentId = documentId; return this; }
        public Builder currentPage(int currentPage) { this.currentPage = currentPage; return this; }
        public Builder totalPages(int totalPages) { this.totalPages = totalPages; return this; }
        public Builder zoomLevel(double zoomLevel) { this.zoomLevel = zoomLevel; return this; }
        public Builder rotation(int rotation) { this.rotation = rotation; return this; }
        public Builder viewMode(String viewMode) { this.viewMode = viewMode; return this; }
        public Builder readingMode(String readingMode) { this.readingMode = readingMode; return this; }
        public Builder theme(String theme) { this.theme = theme; return this; }
        public Builder sidebarOpen(boolean sidebarOpen) { this.sidebarOpen = sidebarOpen; return this; }
        public Builder sidebarTab(String sidebarTab) { this.sidebarTab = sidebarTab; return this; }
        public Builder sidebarWidth(int sidebarWidth) { this.sidebarWidth = sidebarWidth; return this; }
        public Builder fullscreen(boolean fullscreen) { this.fullscreen = fullscreen; return this; }
        public Builder scrollPositionX(double scrollPositionX) { this.scrollPositionX = scrollPositionX; return this; }
        public Builder scrollPositionY(double scrollPositionY) { this.scrollPositionY = scrollPositionY; return this; }
        public Builder windowWidth(int windowWidth) { this.windowWidth = windowWidth; return this; }
        public Builder windowHeight(int windowHeight) { this.windowHeight = windowHeight; return this; }

        public ViewerStateDto build() {
            return new ViewerStateDto(documentId, currentPage, totalPages, zoomLevel, rotation,
                    viewMode, readingMode, theme, sidebarOpen, sidebarTab, sidebarWidth, fullscreen,
                    scrollPositionX, scrollPositionY, windowWidth, windowHeight);
        }
    }
}
