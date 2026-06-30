package com.docfusion.viewer.engine;

import lombok.Getter;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ZoomEngine {

    private static final double[] PRESET_ZOOMS = {
            0.1, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 3.0, 4.0, 5.0, 8.0, 10.0
    };

    private static final double MIN_ZOOM = 0.1;
    private static final double MAX_ZOOM = 10.0;
    private static final double DEFAULT_ZOOM = 1.0;
    private static final double DEFAULT_DPI = 72.0;

    private final Map<String, Double> zoomLevels = new ConcurrentHashMap<>();
    private final Map<String, FitMode> fitModes = new ConcurrentHashMap<>();

    @Getter
    public enum FitMode {
        FIT_PAGE,
        FIT_WIDTH,
        FIT_HEIGHT,
        ACTUAL_SIZE
    }

    public double getZoom(String documentId) {
        return zoomLevels.getOrDefault(documentId, DEFAULT_ZOOM);
    }

    public double setZoom(String documentId, double zoom) {
        double clamped = clampZoom(zoom);
        zoomLevels.put(documentId, clamped);
        fitModes.remove(documentId);
        return clamped;
    }

    public double zoomIn(String documentId) {
        double current = getZoom(documentId);
        double next = snapToNext(current, 1);
        zoomLevels.put(documentId, next);
        fitModes.remove(documentId);
        return next;
    }

    public double zoomOut(String documentId) {
        double current = getZoom(documentId);
        double prev = snapToNext(current, -1);
        zoomLevels.put(documentId, prev);
        fitModes.remove(documentId);
        return prev;
    }

    public double getFitPageZoom(float pageWidth, float pageHeight, float viewportWidth, float viewportHeight) {
        if (pageWidth <= 0 || pageHeight <= 0 || viewportWidth <= 0 || viewportHeight <= 0) {
            return 1.0;
        }
        float widthRatio = viewportWidth / pageWidth;
        float heightRatio = viewportHeight / pageHeight;
        return clampZoom(Math.min(widthRatio, heightRatio));
    }

    public double getFitWidthZoom(float pageWidth, float viewportWidth) {
        if (pageWidth <= 0 || viewportWidth <= 0) {
            return 1.0;
        }
        return clampZoom(viewportWidth / pageWidth);
    }

    public double getFitHeightZoom(float pageHeight, float viewportHeight) {
        if (pageHeight <= 0 || viewportHeight <= 0) {
            return 1.0;
        }
        return clampZoom(viewportHeight / pageHeight);
    }

    public double calculateScale(double zoom, double dpi) {
        double effectiveDpi = dpi > 0 ? dpi : DEFAULT_DPI;
        return zoom * (effectiveDpi / DEFAULT_DPI);
    }

    public FitMode getFitMode(String documentId) {
        return fitModes.get(documentId);
    }

    public double applyFitMode(String documentId, FitMode mode, float pageWidth, float pageHeight,
                                float viewportWidth, float viewportHeight) {
        fitModes.put(documentId, mode);
        double zoom = switch (mode) {
            case FIT_PAGE -> getFitPageZoom(pageWidth, pageHeight, viewportWidth, viewportHeight);
            case FIT_WIDTH -> getFitWidthZoom(pageWidth, viewportWidth);
            case FIT_HEIGHT -> getFitHeightZoom(pageHeight, viewportHeight);
            case ACTUAL_SIZE -> 1.0;
        };
        zoomLevels.put(documentId, zoom);
        return zoom;
    }

    public boolean isAtMinZoom(String documentId) {
        return getZoom(documentId) <= MIN_ZOOM;
    }

    public boolean isAtMaxZoom(String documentId) {
        return getZoom(documentId) >= MAX_ZOOM;
    }

    public void resetZoom(String documentId) {
        zoomLevels.put(documentId, DEFAULT_ZOOM);
        fitModes.remove(documentId);
    }

    public double[] getPresetZooms() {
        return Arrays.copyOf(PRESET_ZOOMS, PRESET_ZOOMS.length);
    }

    private double clampZoom(double zoom) {
        return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
    }

    private double snapToNext(double current, int direction) {
        int closest = 0;
        for (int i = 0; i < PRESET_ZOOMS.length; i++) {
            if (PRESET_ZOOMS[i] <= current) {
                closest = i;
            }
        }
        int next = closest + direction;
        if (next < 0) return PRESET_ZOOMS[0];
        if (next >= PRESET_ZOOMS.length) return PRESET_ZOOMS[PRESET_ZOOMS.length - 1];
        return PRESET_ZOOMS[next];
    }
}
