package com.docfusion.navigation.service;

import com.docfusion.viewer.engine.PdfDocumentManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class NavigationService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(NavigationService.class);

    private final PdfDocumentManager documentManager;
    private final Map<String, Deque<Integer>> navigationHistory = new HashMap<>();
    private final Map<String, Deque<Integer>> forwardHistory = new HashMap<>();

    private static final int MAX_HISTORY = 50;

    public void navigateToPage(String documentId, int pageNumber) {
        Deque<Integer> backStack = navigationHistory.computeIfAbsent(documentId, k -> new ArrayDeque<>());
        Deque<Integer> forwardStack = forwardHistory.computeIfAbsent(documentId, k -> new ArrayDeque<>());

        if (!backStack.isEmpty() && !backStack.peek().equals(pageNumber)) {
            forwardStack.clear();
        }

        if (backStack.isEmpty() || !backStack.peek().equals(pageNumber)) {
            backStack.push(pageNumber);
            if (backStack.size() > MAX_HISTORY) {
                backStack.removeLast();
            }
        }
    }

    public Optional<Integer> goBack(String documentId) {
        Deque<Integer> backStack = navigationHistory.get(documentId);
        Deque<Integer> forwardStack = forwardHistory.get(documentId);
        if (backStack == null || backStack.size() < 2) return Optional.empty();

        int currentPage = backStack.pop();
        forwardStack.push(currentPage);
        return Optional.of(backStack.peek());
    }

    public Optional<Integer> goForward(String documentId) {
        Deque<Integer> forwardStack = forwardHistory.get(documentId);
        Deque<Integer> backStack = navigationHistory.get(documentId);
        if (forwardStack == null || forwardStack.isEmpty()) return Optional.empty();

        int page = forwardStack.pop();
        backStack.push(page);
        return Optional.of(page);
    }

    public List<Integer> getHistory(String documentId) {
        Deque<Integer> stack = navigationHistory.get(documentId);
        if (stack == null) return List.of();
        return new ArrayList<>(stack);
    }

    public boolean canGoBack(String documentId) {
        Deque<Integer> stack = navigationHistory.get(documentId);
        return stack != null && stack.size() > 1;
    }

    public boolean canGoForward(String documentId) {
        Deque<Integer> stack = forwardHistory.get(documentId);
        return stack != null && !stack.isEmpty();
    }

    public void clearHistory(String documentId) {
        navigationHistory.remove(documentId);
        forwardHistory.remove(documentId);
    }
}
