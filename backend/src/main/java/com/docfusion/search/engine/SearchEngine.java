package com.docfusion.search.engine;

import com.docfusion.entity.SearchHistoryEntity;
import com.docfusion.repository.SearchHistoryRepository;
import com.docfusion.search.model.SearchResultDto;
import com.docfusion.search.model.SearchResultDto.Rectangle;
import com.docfusion.search.model.SearchResultDto.SearchMatch;
import com.docfusion.util.SecurityUtils;
import com.docfusion.viewer.engine.PdfDocumentManager;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.springframework.stereotype.Service;

import java.time.Instant;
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

    private static final Logger log = LoggerFactory.getLogger(SearchEngine.class);

    private static final int SNIPPET_CONTEXT_CHARS = 80;
    private static final int MAX_SEARCH_RESULTS = 1000;
    private static final long CACHE_TTL_MS = 60_000;

    private final PdfDocumentManager documentManager;
    private final SearchHistoryRepository searchHistoryRepository;

    private final Map<String, PageTextCache> textCache = new ConcurrentHashMap<>();
    private final Map<String, SearchCacheEntry> resultCache = new ConcurrentHashMap<>();

    public record SearchProgress(int pagesSearched, int totalPages, int resultsFound) {}

    public SearchResultDto search(String query, String documentId, boolean caseSensitive,
                                  boolean wholeWord, boolean regex) {
        return search(query, documentId, caseSensitive, wholeWord, regex, null, null, MAX_SEARCH_RESULTS);
    }

    public SearchResultDto search(String query, String documentId, boolean caseSensitive,
                                  boolean wholeWord, boolean regex,
                                  Integer startPage, Integer endPage, int maxResults) {
        if (query == null || query.trim().isEmpty()) {
            return new SearchResultDto(List.of());
        }

        String cacheKey = buildCacheKey(query, documentId, caseSensitive, wholeWord, regex, startPage, endPage);
        SearchCacheEntry cached = resultCache.get(cacheKey);
        if (cached != null && !cached.isExpired()) {
            log.debug("Returning cached search results for '{}'", query);
            return cached.result();
        }

        Pattern pattern = buildPattern(query, caseSensitive, wholeWord, regex);
        List<SearchMatch> matches = new ArrayList<>();
        PDDocument document = documentManager.openDocument(documentId);

        int actualStart = startPage != null ? startPage : 1;
        int actualEnd = endPage != null ? endPage : document.getNumberOfPages();
        actualEnd = Math.min(actualEnd, document.getNumberOfPages());

        try {
            for (int pageNum = actualStart; pageNum <= actualEnd; pageNum++) {
                String pageText = getPageText(documentId, pageNum);
                if (pageText == null || pageText.isEmpty()) continue;

                Matcher matcher = pattern.matcher(pageText);
                int matchIndex = 0;

                while (matcher.find() && matches.size() < maxResults) {
                    String matchedText = pageText.substring(matcher.start(), matcher.end());

                    int snippetStart = Math.max(0, matcher.start() - SNIPPET_CONTEXT_CHARS);
                    int snippetEnd = Math.min(pageText.length(), matcher.end() + SNIPPET_CONTEXT_CHARS);
                    String context = (snippetStart > 0 ? "..." : "") +
                            pageText.substring(snippetStart, snippetEnd).replace('\n', ' ').trim() +
                            (snippetEnd < pageText.length() ? "..." : "");

                    matches.add(new SearchMatch(
                            pageNum,
                            matchIndex,
                            context,
                            matcher.start(),
                            matcher.end(),
                            List.of(new Rectangle(0, 0, 0, 0))
                    ));
                    matchIndex++;
                }
            }
        } finally {
            documentManager.closeDocument(documentId);
        }

        SearchResultDto result = new SearchResultDto(matches);
        resultCache.put(cacheKey, new SearchCacheEntry(result, System.currentTimeMillis()));

        saveSearchHistory(query, documentId, caseSensitive, wholeWord, regex, matches.size());
        log.info("Search for '{}' found {} results in document {}", query, matches.size(), documentId);

        return result;
    }

    public SearchResultDto searchBasic(String query, String documentId) {
        return search(query, documentId, false, false, false);
    }

    public SearchProgress searchWithProgress(String query, String documentId, boolean caseSensitive,
                                              boolean wholeWord, boolean regex, SearchProgressCallback callback) {
        if (query == null || query.trim().isEmpty()) {
            return new SearchProgress(0, 0, 0);
        }

        Pattern pattern = buildPattern(query, caseSensitive, wholeWord, regex);
        List<SearchMatch> matches = new ArrayList<>();
        PDDocument document = documentManager.openDocument(documentId);
        int totalPages = document.getNumberOfPages();

        try {
            for (int pageNum = 1; pageNum <= totalPages; pageNum++) {
                String pageText = getPageText(documentId, pageNum);
                if (pageText == null || pageText.isEmpty()) continue;

                Matcher matcher = pattern.matcher(pageText);
                int matchIndex = 0;

                while (matcher.find()) {
                    int snippetStart = Math.max(0, matcher.start() - SNIPPET_CONTEXT_CHARS);
                    int snippetEnd = Math.min(pageText.length(), matcher.end() + SNIPPET_CONTEXT_CHARS);
                    String context = (snippetStart > 0 ? "..." : "") +
                            pageText.substring(snippetStart, snippetEnd).replace('\n', ' ').trim() +
                            (snippetEnd < pageText.length() ? "..." : "");

                    matches.add(new SearchMatch(
                            pageNum, matchIndex, context,
                            matcher.start(), matcher.end(),
                            List.of(new Rectangle(0, 0, 0, 0))
                    ));
                    matchIndex++;
                }

                if (callback != null) {
                    callback.onProgress(new SearchProgress(pageNum, totalPages, matches.size()));
                }
            }
        } finally {
            documentManager.closeDocument(documentId);
        }

        return new SearchProgress(totalPages, totalPages, matches.size());
    }

    public Map<Integer, Integer> getMatchCountsPerPage(String query, String documentId) {
        return getMatchCountsPerPage(query, documentId, false, false, false);
    }

    public Map<Integer, Integer> getMatchCountsPerPage(String query, String documentId,
                                                        boolean caseSensitive, boolean wholeWord, boolean regex) {
        Pattern pattern = buildPattern(query, caseSensitive, wholeWord, regex);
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

    public List<String> getSearchSuggestions(String userId, String documentId) {
        List<SearchHistoryEntity> history;
        if (documentId != null && !documentId.isEmpty()) {
            history = searchHistoryRepository.findByUserIdAndDocumentId(userId, documentId);
        } else {
            history = searchHistoryRepository.findByUserIdOrderBySearchedAtDesc(userId);
        }

        return history.stream()
                .map(SearchHistoryEntity::getQuery)
                .distinct()
                .limit(10)
                .collect(Collectors.toList());
    }

    public void clearTextCache(String documentId) {
        if (documentId != null) {
            textCache.keySet().removeIf(k -> k.startsWith(documentId + ":"));
            resultCache.keySet().removeIf(k -> k.contains(documentId));
        } else {
            textCache.clear();
            resultCache.clear();
        }
    }

    public void clearAllCaches() {
        textCache.clear();
        resultCache.clear();
    }

    private String getPageText(String documentId, int pageNumber) {
        String cacheKey = documentId + ":" + pageNumber;
        PageTextCache cached = textCache.get(cacheKey);
        if (cached != null && !cached.isExpired()) return cached.text();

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

    private String buildCacheKey(String query, String documentId, boolean caseSensitive,
                                  boolean wholeWord, boolean regex, Integer startPage, Integer endPage) {
        return String.format("%s|%s|%s|%s|%s|%s|%s",
                query, documentId, caseSensitive, wholeWord, regex, startPage, endPage);
    }

    private void saveSearchHistory(String query, String documentId, boolean caseSensitive,
                                    boolean wholeWord, boolean regex, int resultCount) {
        try {
            SearchHistoryEntity history = new SearchHistoryEntity();
            SecurityUtils.getCurrentUserId().ifPresent(uid -> history.setUserId(uid.toString()));
            history.setQuery(query);
            history.setDocumentId(documentId);
            history.setCaseSensitive(caseSensitive);
            history.setWholeWord(wholeWord);
            history.setUseRegex(regex);
            history.setResultCount(resultCount);
            history.setSearchedAt(Instant.now());
            searchHistoryRepository.save(history);
        } catch (Exception e) {
            log.warn("Failed to save search history: {}", e.getMessage());
        }
    }

    @FunctionalInterface
    public interface SearchProgressCallback {
        void onProgress(SearchProgress progress);
    }

    private record PageTextCache(String text, long cachedAt) {
        boolean isExpired() {
            return System.currentTimeMillis() - cachedAt > CACHE_TTL_MS;
        }
    }

    private record SearchCacheEntry(SearchResultDto result, long cachedAt) {
        boolean isExpired() {
            return System.currentTimeMillis() - cachedAt > CACHE_TTL_MS;
        }
    }
}
