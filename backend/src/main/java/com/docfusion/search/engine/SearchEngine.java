package com.docfusion.search.engine;

import com.docfusion.viewer.engine.PdfDocumentManager;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class SearchEngine {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(SearchEngine.class);

    private final PdfDocumentManager documentManager;
    private final Map<String, PageTextCache> textCache = new ConcurrentHashMap<>();

    private static final int SNIPPET_CONTEXT_CHARS = 60;
    private static final int MAX_SEARCH_RESULTS = 1000;

    public record SearchResult(
            String documentId,
            int pageNumber,
            String text,
            String snippet,
            float x,
            float y,
            float width,
            float height,
            int matchIndex,
            int totalMatchesOnPage
    ) {}

    public record SearchRequest(
            String query,
            boolean caseSensitive,
            boolean wholeWord,
            boolean regex,
            String documentId,
            Integer startPage,
            Integer endPage,
            int maxResults
    ) {
        public static SearchRequest basic(String query, String documentId) {
            return new SearchRequest(query, false, false, false, documentId, null, null, MAX_SEARCH_RESULTS);
        }
    }

    public List<SearchResult> search(SearchRequest request) {
        String query = request.query();
        if (query == null || query.trim().isEmpty()) return List.of();

        Pattern pattern = buildPattern(query, request.caseSensitive(), request.wholeWord(), request.regex());
        List<SearchResult> results = new ArrayList<>();
        PDDocument document = documentManager.openDocument(request.documentId());

        int startPage = request.startPage() != null ? request.startPage() : 1;
        int endPage = request.endPage() != null ? request.endPage() : document.getNumberOfPages();
        endPage = Math.min(endPage, document.getNumberOfPages());

        try {
            for (int pageNum = startPage; pageNum <= endPage; pageNum++) {
                String pageText = getPageText(request.documentId(), pageNum);
                if (pageText == null || pageText.isEmpty()) continue;

                Matcher matcher = pattern.matcher(pageText);
                int matchIndex = 0;
                int totalMatchesOnPage = 0;

                List<int[]> matchPositions = new ArrayList<>();
                while (matcher.find() && totalMatchesOnPage < 100) {
                    matchPositions.add(new int[]{matcher.start(), matcher.end()});
                    totalMatchesOnPage++;
                }

                for (int[] pos : matchPositions) {
                    int start = Math.max(0, pos[0] - SNIPPET_CONTEXT_CHARS);
                    int end = Math.min(pageText.length(), pos[1] + SNIPPET_CONTEXT_CHARS);
                    String snippet = (start > 0 ? "..." : "") +
                            pageText.substring(start, end).replace('\n', ' ').trim() +
                            (end < pageText.length() ? "..." : "");

                    results.add(new SearchResult(
                            request.documentId(),
                            pageNum,
                            pageText.substring(pos[0], pos[1]),
                            snippet,
                            0, 0, 0, 0,
                            matchIndex,
                            totalMatchesOnPage
                    ));
                    matchIndex++;

                    if (results.size() >= request.maxResults()) break;
                }
                if (results.size() >= request.maxResults()) break;
            }
        } finally {
            documentManager.closeDocument(request.documentId());
        }

        log.info("Search for '{}' found {} results in document {}",
                query, results.size(), request.documentId());
        return results;
    }

    public List<SearchResult> searchBasic(String query, String documentId) {
        return search(SearchRequest.basic(query, documentId));
    }

    public Map<Integer, Integer> getMatchCountsPerPage(String query, String documentId) {
        Pattern pattern = buildPattern(query, false, false, false);
        Map<Integer, Integer> counts = new LinkedHashMap<>();
        PDDocument document = documentManager.openDocument(documentId);

        try {
            for (int pageNum = 1; pageNum <= document.getNumberOfPages(); pageNum++) {
                String pageText = getPageText(documentId, pageNum);
                if (pageText == null) continue;
                Matcher matcher = pattern.matcher(pageText);
                int count = 0;
                while (matcher.find()) count++;
                if (count > 0) counts.put(pageNum, count);
            }
        } finally {
            documentManager.closeDocument(documentId);
        }
        return counts;
    }

    public void clearTextCache(String documentId) {
        textCache.remove(documentId);
    }

    public void clearAllCaches() {
        textCache.clear();
    }

    private String getPageText(String documentId, int pageNumber) {
        String cacheKey = documentId + ":" + pageNumber;
        PageTextCache cached = textCache.get(cacheKey);
        if (cached != null) return cached.text();

        String text = documentManager.extractTextFromPage(documentId, pageNumber);
        textCache.put(cacheKey, new PageTextCache(text, System.currentTimeMillis()));
        return text;
    }

    private Pattern buildPattern(String query, boolean caseSensitive, boolean wholeWord, boolean isRegex) {
        String patternStr = isRegex ? query : Pattern.quote(query);
        if (wholeWord) patternStr = "\\b" + patternStr + "\\b";
        int flags = caseSensitive ? 0 : Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE;
        return Pattern.compile(patternStr, flags);
    }

    private record PageTextCache(String text, long cachedAt) {}
}
