package com.docfusion.viewer.engine;

import com.docfusion.exception.FileProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.text.TextPosition;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.StringWriter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TextSelectionEngine {

    private final PdfDocumentManager documentManager;

    public record TextSelection(
            String text,
            int pageNumber,
            int startIndex,
            int endIndex,
            List<TextBounds> bounds
    ) {}

    public record TextBounds(
            float x,
            float y,
            float width,
            float height
    ) {}

    public Optional<TextSelection> selectTextAtPoint(String filePath, int pageNumber, float x, float y) {
        PDDocument document = documentManager.openDocument(filePath);
        var lock = documentManager.getLock(filePath);

        lock.readLock().lock();
        try {
            PDPage page = document.getPage(pageNumber - 1);
            float pageHeight = page.getMediaBox().getHeight();

            var stripper = new PDFTextStripper() {
                @Override
                protected void writeString(String text, List<TextPosition> textPositions) throws IOException {
                    for (TextPosition pos : textPositions) {
                        float charX = pos.getXDirAdj();
                        float charY = pageHeight - pos.getYDirAdj();
                        float charWidth = pos.getWidthDirAdj();
                        float charHeight = pos.getHeightDir();

                        if (x >= charX && x <= charX + charWidth &&
                                y >= charY - charHeight && y <= charY) {
                            String word = extractWordAt(textPositions, textPositions.indexOf(pos));
                            List<TextBounds> bounds = getBoundsForText(textPositions,
                                    textPositions.indexOf(pos) - countLeadingChars(word, textPositions, textPositions.indexOf(pos)),
                                    textPositions.indexOf(pos) + countTrailingChars(word, textPositions, textPositions.indexOf(pos)),
                                    pageHeight);
                            throw new FoundSelectionException(new TextSelection(word, pageNumber, 0, word.length(), bounds));
                        }
                    }
                }
            };
            stripper.setStartPage(pageNumber);
            stripper.setEndPage(pageNumber);
            stripper.getText(document);
        } catch (FoundSelectionException e) {
            return Optional.of(e.selection);
        } catch (IOException e) {
            log.warn("Text selection at point failed: {}", e.getMessage());
        } finally {
            lock.readLock().unlock();
        }
        return Optional.empty();
    }

    public Optional<TextSelection> selectTextInRange(String filePath, int pageNumber,
                                                      float x1, float y1, float x2, float y2) {
        PDDocument document = documentManager.openDocument(filePath);
        var lock = documentManager.getLock(filePath);

        lock.readLock().lock();
        try {
            PDPage page = document.getPage(pageNumber - 1);
            float pageHeight = page.getMediaBox().getHeight();

            float minX = Math.min(x1, x2);
            float maxX = Math.max(x1, x2);
            float minY = Math.min(y1, y2);
            float maxY = Math.max(y1, y2);

            List<TextPosition> allPositions = new ArrayList<>();
            List<Float> pageHeights = new ArrayList<>();

            var stripper = new PDFTextStripper() {
                @Override
                protected void writeString(String text, List<TextPosition> textPositions) {
                    allPositions.addAll(textPositions);
                    for (TextPosition pos : textPositions) {
                        pageHeights.add(pageHeight);
                    }
                }
            };
            stripper.setStartPage(pageNumber);
            stripper.setEndPage(pageNumber);
            stripper.getText(document);

            List<TextPosition> selected = new ArrayList<>();
            for (int i = 0; i < allPositions.size(); i++) {
                TextPosition pos = allPositions.get(i);
                float ph = i < pageHeights.size() ? pageHeights.get(i) : pageHeight;
                float charX = pos.getXDirAdj();
                float charY = ph - pos.getYDirAdj();

                if (charX >= minX && charX <= maxX && charY >= minY && charY <= maxY) {
                    selected.add(pos);
                }
            }

            if (selected.isEmpty()) {
                return Optional.empty();
            }

            String text = selected.stream()
                    .map(TextPosition::getUnicode)
                    .collect(Collectors.joining());
            List<TextBounds> bounds = selected.stream()
                    .map(p -> new TextBounds(p.getXDirAdj(), ph - p.getYDirAdj(),
                            p.getWidthDirAdj(), p.getHeight()))
                    .toList();

            return Optional.of(new TextSelection(text, pageNumber, 0, text.length(), bounds));
        } catch (IOException e) {
            log.warn("Text selection in range failed: {}", e.getMessage());
            return Optional.empty();
        } finally {
            lock.readLock().unlock();
        }
    }

    public Optional<TextSelection> selectWordAtPoint(String filePath, int pageNumber, float x, float y) {
        PDDocument document = documentManager.openDocument(filePath);
        var lock = documentManager.getLock(filePath);

        lock.readLock().lock();
        try {
            PDPage page = document.getPage(pageNumber - 1);
            float pageHeight = page.getMediaBox().getHeight();

            List<TextPosition> allPositions = new ArrayList<>();

            var stripper = new PDFTextStripper() {
                @Override
                protected void writeString(String text, List<TextPosition> textPositions) {
                    allPositions.addAll(textPositions);
                }
            };
            stripper.setStartPage(pageNumber);
            stripper.setEndPage(pageNumber);
            stripper.getText(document);

            for (int i = 0; i < allPositions.size(); i++) {
                TextPosition pos = allPositions.get(i);
                float charX = pos.getXDirAdj();
                float charY = pageHeight - pos.getYDirAdj();
                float charWidth = pos.getWidthDirAdj();
                float charHeight = pos.getHeight();

                if (x >= charX && x <= charX + charWidth &&
                        y >= charY - charHeight && y <= charY) {
                    int wordStart = findWordBoundary(allPositions, i, -1);
                    int wordEnd = findWordBoundary(allPositions, i, 1);

                    StringBuilder word = new StringBuilder();
                    List<TextBounds> bounds = new ArrayList<>();
                    for (int j = wordStart; j <= wordEnd && j < allPositions.size(); j++) {
                        TextPosition p = allPositions.get(j);
                        word.append(p.getUnicode());
                        bounds.add(new TextBounds(p.getXDirAdj(), pageHeight - p.getYDirAdj(),
                                p.getWidthDirAdj(), p.getHeight()));
                    }

                    if (!word.isEmpty()) {
                        return Optional.of(new TextSelection(word.toString(), pageNumber,
                                wordStart, wordEnd, bounds));
                    }
                }
            }
            return Optional.empty();
        } catch (IOException e) {
            log.warn("Word selection at point failed: {}", e.getMessage());
            return Optional.empty();
        } finally {
            lock.readLock().unlock();
        }
    }

    public String getSelectedText(String filePath, int pageNumber, int startIndex, int endIndex) {
        String pageText = getPageText(filePath, pageNumber);
        if (pageText.isEmpty()) return "";
        int start = Math.max(0, Math.min(startIndex, pageText.length() - 1));
        int end = Math.max(start, Math.min(endIndex, pageText.length()));
        return pageText.substring(start, end);
    }

    public String getPageText(String filePath, int pageNumber) {
        return documentManager.extractTextFromPage(filePath, pageNumber);
    }

    public List<TextBounds> getCharacterBounds(String filePath, int pageNumber, int startIndex, int endIndex) {
        PDDocument document = documentManager.openDocument(filePath);
        var lock = documentManager.getLock(filePath);

        lock.readLock().lock();
        try {
            PDPage page = document.getPage(pageNumber - 1);
            float pageHeight = page.getMediaBox().getHeight();
            List<TextBounds> bounds = new ArrayList<>();

            var stripper = new PDFTextStripper() {
                @Override
                protected void writeString(String text, List<TextPosition> textPositions) {
                    for (int i = startIndex; i <= endIndex && i < textPositions.size(); i++) {
                        TextPosition pos = textPositions.get(i);
                        bounds.add(new TextBounds(
                                pos.getXDirAdj(),
                                pageHeight - pos.getYDirAdj(),
                                pos.getWidthDirAdj(),
                                pos.getHeight()
                        ));
                    }
                }
            };
            stripper.setStartPage(pageNumber);
            stripper.setEndPage(pageNumber);
            stripper.getText(document);

            return bounds;
        } catch (IOException e) {
            log.warn("Failed to get character bounds: {}", e.getMessage());
            return List.of();
        } finally {
            lock.readLock().unlock();
        }
    }

    private int findWordBoundary(List<TextPosition> positions, int start, int direction) {
        int i = start;
        while (i >= 0 && i < positions.size()) {
            String ch = positions.get(i).getUnicode();
            if (ch.isBlank() || ch.equals(" ") || ch.equals("\n") || ch.equals("\t")) {
                return i - (direction > 0 ? 0 : 1);
            }
            i += direction;
        }
        return direction > 0 ? positions.size() - 1 : 0;
    }

    private String extractWordAt(List<TextPosition> positions, int index) {
        int start = findWordBoundary(positions, index, -1);
        int end = findWordBoundary(positions, index, 1);
        StringBuilder word = new StringBuilder();
        for (int i = start; i <= end && i < positions.size(); i++) {
            word.append(positions.get(i).getUnicode());
        }
        return word.toString();
    }

    private List<TextBounds> getBoundsForText(List<TextPosition> positions, int start, int end, float pageHeight) {
        List<TextBounds> bounds = new ArrayList<>();
        for (int i = Math.max(0, start); i <= Math.min(end, positions.size() - 1); i++) {
            TextPosition pos = positions.get(i);
            bounds.add(new TextBounds(pos.getXDirAdj(), pageHeight - pos.getYDirAdj(),
                    pos.getWidthDirAdj(), pos.getHeight()));
        }
        return bounds;
    }

    private int countLeadingChars(String word, List<TextPosition> positions, int index) {
        int count = 0;
        for (int i = index - 1; i >= 0; i--) {
            String ch = positions.get(i).getUnicode();
            if (ch.isBlank() || ch.equals(" ")) break;
            count++;
        }
        return count;
    }

    private int countTrailingChars(String word, List<TextPosition> positions, int index) {
        int count = 0;
        for (int i = index + 1; i < positions.size(); i++) {
            String ch = positions.get(i).getUnicode();
            if (ch.isBlank() || ch.equals(" ")) break;
            count++;
        }
        return count;
    }

    private static class FoundSelectionException extends RuntimeException {
        final TextSelection selection;

        FoundSelectionException(TextSelection selection) {
            super("Found selection", null, false, false);
            this.selection = selection;
        }
    }
}
