package com.docfusion.undo.service;

import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class UndoRedoService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(UndoRedoService.class);

    private final Map<String, UndoRedoStack> documentStacks = new ConcurrentHashMap<>();

    private static final int MAX_HISTORY = 100;

    public record UndoAction(
            String actionType,
            String actionId,
            Object previousState,
            Object newState,
            long timestamp,
            String description
    ) {}

    private static class UndoRedoStack {
        final Deque<UndoAction> undoStack = new ArrayDeque<>();
        final Deque<UndoAction> redoStack = new ArrayDeque<>();
    }

    public void recordAction(String documentId, String actionType, String actionId,
                             Object previousState, Object newState, String description) {
        UndoRedoStack stack = documentStacks.computeIfAbsent(documentId, k -> new UndoRedoStack());

        UndoAction action = new UndoAction(actionType, actionId, previousState, newState,
                System.currentTimeMillis(), description);

        stack.undoStack.push(action);
        stack.redoStack.clear();

        if (stack.undoStack.size() > MAX_HISTORY) {
            stack.undoStack.removeLast();
        }

        log.debug("Undo action recorded: {} - {}", actionType, description);
    }

    public Optional<UndoAction> undo(String documentId) {
        UndoRedoStack stack = documentStacks.get(documentId);
        if (stack == null || stack.undoStack.isEmpty()) return Optional.empty();

        UndoAction action = stack.undoStack.pop();
        stack.redoStack.push(action);
        log.debug("Undo: {}", action.description());
        return Optional.of(action);
    }

    public Optional<UndoAction> redo(String documentId) {
        UndoRedoStack stack = documentStacks.get(documentId);
        if (stack == null || stack.redoStack.isEmpty()) return Optional.empty();

        UndoAction action = stack.redoStack.pop();
        stack.undoStack.push(action);
        log.debug("Redo: {}", action.description());
        return Optional.of(action);
    }

    public List<UndoAction> getUndoHistory(String documentId) {
        UndoRedoStack stack = documentStacks.get(documentId);
        if (stack == null) return List.of();
        return new ArrayList<>(stack.undoStack);
    }

    public List<UndoAction> getRedoHistory(String documentId) {
        UndoRedoStack stack = documentStacks.get(documentId);
        if (stack == null) return List.of();
        return new ArrayList<>(stack.redoStack);
    }

    public boolean canUndo(String documentId) {
        UndoRedoStack stack = documentStacks.get(documentId);
        return stack != null && !stack.undoStack.isEmpty();
    }

    public boolean canRedo(String documentId) {
        UndoRedoStack stack = documentStacks.get(documentId);
        return stack != null && !stack.redoStack.isEmpty();
    }

    public void clear(String documentId) {
        documentStacks.remove(documentId);
    }

    public void clearAll() {
        documentStacks.clear();
    }
}
