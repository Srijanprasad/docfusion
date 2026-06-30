package com.docfusion.search.model;

import java.util.List;

public record SearchResultDto(
        int totalResults,
        List<SearchMatch> results
) {
    public SearchResultDto {
        if (results == null) {
            results = List.of();
        }
    }

    public SearchResultDto(List<SearchMatch> results) {
        this(results != null ? results.size() : 0, results != null ? results : List.of());
    }

    public record Rectangle(double x, double y, double width, double height) {}

    public record SearchMatch(
            int pageNumber,
            int matchIndex,
            String context,
            int startIndex,
            int endIndex,
            List<Rectangle> bounds
    ) {
        public SearchMatch {
            if (bounds == null) {
                bounds = List.of();
            }
        }
    }
}
