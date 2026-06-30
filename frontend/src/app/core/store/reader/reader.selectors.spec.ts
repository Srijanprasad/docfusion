import { initialReaderState, ReaderState, Annotation, Highlight, Bookmark } from './reader.state';
import {
  selectReaderState, selectCurrentPage, selectTotalPages, selectZoom,
  selectReadingProgress, selectCanZoomIn, selectCanZoomOut,
  selectCurrentPageAnnotations, selectHasAnnotations, selectHasHighlights,
  selectHasBookmarks, selectAnnotatedPages, selectHighlightedPages,
  selectPageRange, selectAnnotationsByPage, selectHighlightsByPage,
  selectBookmarksByPage, selectDrawingsByPage, selectCommentsByPage,
  selectFormFieldsByPage, selectCurrentSearchMatch, selectSearchMatchAt,
  selectFavoriteBookmarks, selectPageImage, selectThumbnail,
  selectIsPageLoading, selectPageDimension,
} from './reader.selectors';

function createState(overrides: Partial<ReaderState> = {}): ReaderState {
  return { ...initialReaderState, ...overrides };
}

describe('Reader Selectors', () => {
  it('selectReaderState should return the reader slice', () => {
    const state = createState({ documentId: 'doc-1' });
    const result = selectReaderState.projector(state);
    expect(result).toBe(state);
  });

  it('selectCurrentPage should return currentPage', () => {
    const result = selectCurrentPage.projector(createState({ currentPage: 5 }));
    expect(result).toBe(5);
  });

  it('selectTotalPages should return totalPages', () => {
    const result = selectTotalPages.projector(createState({ totalPages: 20 }));
    expect(result).toBe(20);
  });

  it('selectZoom should return zoom', () => {
    const result = selectZoom.projector(createState({ zoom: 1.5 }));
    expect(result).toBe(1.5);
  });

  describe('selectReadingProgress', () => {
    it('should compute percentage rounded', () => {
      const result = selectReadingProgress.projector(1, 10);
      expect(result).toBe(10);
    });

    it('should return 0 when totalPages is 0', () => {
      const result = selectReadingProgress.projector(1, 0);
      expect(result).toBe(0);
    });

    it('should handle exact mid-point', () => {
      const result = selectReadingProgress.projector(5, 10);
      expect(result).toBe(50);
    });

    it('should return 100 when on last page', () => {
      const result = selectReadingProgress.projector(10, 10);
      expect(result).toBe(100);
    });
  });

  describe('selectCanZoomIn', () => {
    it('should return true when zoom is below 10', () => {
      const result = selectCanZoomIn.projector(5);
      expect(result).toBe(true);
    });

    it('should return false when zoom is at max 10', () => {
      const result = selectCanZoomIn.projector(10);
      expect(result).toBe(false);
    });
  });

  describe('selectCanZoomOut', () => {
    it('should return true when zoom is above 0.1', () => {
      const result = selectCanZoomOut.projector(1);
      expect(result).toBe(true);
    });

    it('should return false when zoom is at min 0.1', () => {
      const result = selectCanZoomOut.projector(0.1);
      expect(result).toBe(false);
    });
  });

  describe('selectCurrentPageAnnotations', () => {
    it('should return annotations for the current page', () => {
      const state = createState({
        currentPageAnnotations: [{ id: 'ann-1', pageNumber: 2 } as Annotation]
      });
      const result = selectCurrentPageAnnotations.projector(state);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe('ann-1');
    });
  });

  describe('selectHasAnnotations', () => {
    it('should return true when annotations exist', () => {
      const result = selectHasAnnotations.projector([{ id: 'ann-1' } as Annotation]);
      expect(result).toBe(true);
    });

    it('should return false when annotations is empty', () => {
      const result = selectHasAnnotations.projector([]);
      expect(result).toBe(false);
    });
  });

  describe('selectHasHighlights', () => {
    it('should return true when highlights exist', () => {
      const result = selectHasHighlights.projector([{ id: 'hl-1' } as Highlight]);
      expect(result).toBe(true);
    });

    it('should return false when highlights is empty', () => {
      const result = selectHasHighlights.projector([]);
      expect(result).toBe(false);
    });
  });

  describe('selectHasBookmarks', () => {
    it('should return true when bookmarks exist', () => {
      const result = selectHasBookmarks.projector([{ id: 'bm-1' } as Bookmark]);
      expect(result).toBe(true);
    });

    it('should return false when bookmarks is empty', () => {
      const result = selectHasBookmarks.projector([]);
      expect(result).toBe(false);
    });
  });

  describe('selectAnnotatedPages', () => {
    it('should return sorted unique page numbers from annotations', () => {
      const annotations = [
        { pageNumber: 5 } as Annotation,
        { pageNumber: 2 } as Annotation,
        { pageNumber: 5 } as Annotation,
        { pageNumber: 1 } as Annotation,
      ];
      const result = selectAnnotatedPages.projector(annotations);
      expect(result).toEqual([1, 2, 5]);
    });

    it('should return empty array when no annotations', () => {
      const result = selectAnnotatedPages.projector([]);
      expect(result).toEqual([]);
    });
  });

  describe('selectHighlightedPages', () => {
    it('should return sorted unique page numbers from highlights', () => {
      const highlights = [
        { pageNumber: 3 } as Highlight,
        { pageNumber: 1 } as Highlight,
        { pageNumber: 3 } as Highlight,
      ];
      const result = selectHighlightedPages.projector(highlights);
      expect(result).toEqual([1, 3]);
    });
  });

  describe('selectPageRange', () => {
    it('should return [currentPage] for single mode', () => {
      const result = selectPageRange.projector(3, 10, 'single');
      expect(result).toEqual([3]);
    });

    it('should return [currentPage] for continuous mode', () => {
      const result = selectPageRange.projector(3, 10, 'continuous');
      expect(result).toEqual([3]);
    });

    describe('facing mode', () => {
      it('should return pair starting with odd page', () => {
        const result = selectPageRange.projector(3, 10, 'facing');
        expect(result).toEqual([3, 4]);
      });

      it('should adjust even page to show previous spread', () => {
        const result = selectPageRange.projector(4, 10, 'facing');
        expect(result).toEqual([3, 4]);
      });

      it('should handle last page without a right pair', () => {
        const result = selectPageRange.projector(10, 10, 'facing');
        expect(result).toEqual([9, 10]);
      });
    });

    describe('cover-facing mode', () => {
      it('should return [1] for cover page', () => {
        const result = selectPageRange.projector(1, 10, 'cover-facing');
        expect(result).toEqual([1]);
      });

      it('should return correct spread after cover', () => {
        const result = selectPageRange.projector(3, 10, 'cover-facing');
        expect(result).toEqual([2, 3]);
      });

      it('should adjust even pages', () => {
        const result = selectPageRange.projector(4, 10, 'cover-facing');
        expect(result).toEqual([2, 3]);
      });

      it('should fallback to cover if no valid pages', () => {
        const result = selectPageRange.projector(1, 1, 'cover-facing');
        expect(result).toEqual([1]);
      });
    });
  });

  describe('parameterized selectors', () => {
    const annotations = [
      { id: 'ann-1', pageNumber: 2 } as Annotation,
      { id: 'ann-2', pageNumber: 5 } as Annotation,
      { id: 'ann-3', pageNumber: 2 } as Annotation,
    ];

    const highlights = [
      { id: 'hl-1', pageNumber: 2 } as Highlight,
      { id: 'hl-2', pageNumber: 3 } as Highlight,
    ];

    const bookmarks = [
      { id: 'bm-1', pageNumber: 2 } as Bookmark,
      { id: 'bm-2', pageNumber: 5 } as Bookmark,
    ];

    it('selectAnnotationsByPage should filter by page', () => {
      const result = selectAnnotationsByPage(2).projector(annotations);
      expect(result.length).toBe(2);
      expect(result.map(a => a.id)).toEqual(['ann-1', 'ann-3']);
    });

    it('selectHighlightsByPage should filter by page', () => {
      const result = selectHighlightsByPage(2).projector(highlights);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe('hl-1');
    });

    it('selectBookmarksByPage should filter by page', () => {
      const result = selectBookmarksByPage(5).projector(bookmarks);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe('bm-2');
    });

    it('selectDrawingsByPage should filter by page', () => {
      const drawings = [{ id: 'dr-1', pageNumber: 3 }];
      const result = selectDrawingsByPage(3).projector(drawings);
      expect(result.length).toBe(1);
    });

    it('selectCommentsByPage should filter by page', () => {
      const comments = [{ id: 'cm-1', pageNumber: 1 }];
      const result = selectCommentsByPage(1).projector(comments);
      expect(result.length).toBe(1);
    });

    it('selectFormFieldsByPage should filter by page', () => {
      const fields = [{ id: 'f1', pageNumber: 2 }];
      const result = selectFormFieldsByPage(2).projector(fields);
      expect(result.length).toBe(1);
    });
  });

  describe('selectPageImage', () => {
    it('should return image for the given page', () => {
      const images = { 1: 'data:img1', 2: 'data:img2' };
      const result = selectPageImage(2).projector(images);
      expect(result).toBe('data:img2');
    });

    it('should return undefined for missing page', () => {
      const result = selectPageImage(99).projector({});
      expect(result).toBeUndefined();
    });
  });

  describe('selectThumbnail', () => {
    it('should return thumbnail for the given page', () => {
      const thumbs = { 1: 'data:thumb1' };
      const result = selectThumbnail(1).projector(thumbs);
      expect(result).toBe('data:thumb1');
    });
  });

  describe('selectIsPageLoading', () => {
    it('should return true if page is in loadingPages set', () => {
      const set = new Set([2, 5]);
      const result = selectIsPageLoading(2).projector(set);
      expect(result).toBe(true);
    });

    it('should return false if page is not loading', () => {
      const result = selectIsPageLoading(3).projector(new Set([1, 2]));
      expect(result).toBe(false);
    });
  });

  describe('selectPageDimension', () => {
    it('should return dimensions for the given page', () => {
      const dims = { 1: { width: 612, height: 792 } };
      const result = selectPageDimension(1).projector(dims);
      expect(result).toEqual({ width: 612, height: 792 });
    });
  });

  describe('selectFavoriteBookmarks', () => {
    it('should return only favorite bookmarks', () => {
      const bookmarks = [
        { id: 'bm-1', favorite: true } as Bookmark,
        { id: 'bm-2', favorite: false } as Bookmark,
        { id: 'bm-3', favorite: true } as Bookmark,
      ];
      const result = selectFavoriteBookmarks.projector(bookmarks);
      expect(result.length).toBe(2);
      expect(result.map(b => b.id)).toEqual(['bm-1', 'bm-3']);
    });
  });

  describe('selectCurrentSearchMatch', () => {
    it('should return the match at the current index', () => {
      const results = {
        totalResults: 2,
        results: [
          { pageNumber: 1, matchIndex: 0, context: 'hello', startIndex: 0, endIndex: 5, bounds: [] },
          { pageNumber: 2, matchIndex: 0, context: 'world', startIndex: 0, endIndex: 5, bounds: [] },
        ]
      };
      const result = selectCurrentSearchMatch.projector(results, 2);
      expect(result).toEqual(results.results[1]);
    });

    it('should return null when no match at index', () => {
      const result = selectCurrentSearchMatch.projector(null, 1);
      expect(result).toBeNull();
    });
  });

  describe('selectSearchMatchAt', () => {
    it('should return match at 1-based index', () => {
      const results = {
        totalResults: 2,
        results: [
          { pageNumber: 1, matchIndex: 0, context: 'hello', startIndex: 0, endIndex: 5, bounds: [] },
        ]
      };
      const result = selectSearchMatchAt(1).projector(results);
      expect(result).toEqual(results.results[0]);
    });

    it('should return null for out of range index', () => {
      const results = { totalResults: 1, results: [] };
      const result = selectSearchMatchAt(5).projector(results);
      expect(result).toBeNull();
    });
  });

  describe('memoization', () => {
    it('should return same reference for same input state', () => {
      const state = createState({ currentPage: 3, totalPages: 10 });
      const first = selectReadingProgress.projector(state.currentPage, state.totalPages);
      const second = selectReadingProgress.projector(state.currentPage, state.totalPages);
      expect(first).toBe(second);
    });
  });
});
