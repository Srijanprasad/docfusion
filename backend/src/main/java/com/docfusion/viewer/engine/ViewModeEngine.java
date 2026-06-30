package com.docfusion.viewer.engine;

import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class ViewModeEngine {

    private final Map<String, ViewMode> viewModes = new ConcurrentHashMap<>();
    private final Map<String, ReadingMode> readingModes = new ConcurrentHashMap<>();

    @Getter
    public enum ViewMode {
        SINGLE_PAGE(false, 8.0, false),
        CONTINUOUS_SCROLL(false, 12.0, false),
        TWO_PAGE(false, 16.0, false),
        BOOK_VIEW(true, 24.0, true);

        private final boolean showShadow;
        private final double defaultSpacing;
        private final boolean coverAlone;

        ViewMode(boolean showShadow, double defaultSpacing, boolean coverAlone) {
            this.showShadow = showShadow;
            this.defaultSpacing = defaultSpacing;
            this.coverAlone = coverAlone;
        }
    }

    @Getter
    public enum ReadingMode {
        NORMAL("#FFFFFF", "#1A1A2E", "#000000"),
        DARK("#1A1A2E", "#16213E", "#E0E0E0"),
        SEPIA("#FBF0D9", "#F5E6C8", "#5B4636"),
        HIGH_CONTRAST("#000000", "#000000", "#FFFFFF"),
        NIGHT("#0D0D0D", "#1A1A1A", "#888888"),
        CUSTOM_BACKGROUND("#FFFFFF", "#FFFFFF", "#000000"),
        CUSTOM_PAGE_COLOR("#FFFFFF", "#FFFFFF", "#000000");

        private final String backgroundColor;
        private final String pageBackgroundColor;
        private final String textColor;

        ReadingMode(String backgroundColor, String pageBackgroundColor, String textColor) {
            this.backgroundColor = backgroundColor;
            this.pageBackgroundColor = pageBackgroundColor;
            this.textColor = textColor;
        }
    }

    public ViewMode getViewMode(String documentId) {
        return viewModes.getOrDefault(documentId, ViewMode.SINGLE_PAGE);
    }

    public void setViewMode(String documentId, ViewMode mode) {
        viewModes.put(documentId, mode);
        log.debug("View mode set to {} for document: {}", mode, documentId);
    }

    public ReadingMode getReadingMode(String documentId) {
        return readingModes.getOrDefault(documentId, ReadingMode.NORMAL);
    }

    public void setReadingMode(String documentId, ReadingMode mode) {
        readingModes.put(documentId, mode);
        log.debug("Reading mode set to {} for document: {}", mode, documentId);
    }

    public String getPageBackgroundColor(ReadingMode mode) {
        return mode.getPageBackgroundColor();
    }

    public String getTextColor(ReadingMode mode) {
        return mode.getTextColor();
    }

    public double getPageSpacing(ViewMode mode) {
        return mode.getDefaultSpacing();
    }

    public boolean showCoverAlone(ViewMode mode) {
        return mode.isCoverAlone();
    }
}
