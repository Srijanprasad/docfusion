import { readerReducer } from './reader.reducer';
import { initialReaderState, ReaderState, Annotation, Highlight, Bookmark, Comment, Drawing } from './reader.state';
import * as ViewerActions from './reader.actions';

function generateState(overrides: Partial<ReaderState> = {}): ReaderState {
  return { ...initialReaderState, ...overrides };
}

describe('ReaderReducer', () => {
  describe('unknown action', () => {
    it('should return the default state', () => {
      const action = { type: 'Unknown' } as any;
      const result = readerReducer(initialReaderState, action);
      expect(result).toEqual(initialReaderState);
    });
  });

  describe('openDocument', () => {
    it('should set loading on openDocument', () => {
      const action = ViewerActions.openDocument({ filePath: '/test.pdf' });
      const result = readerReducer(initialReaderState, action);
      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should set document details on openDocumentSuccess', () => {
      const action = ViewerActions.openDocumentSuccess({
        documentId: '123', filePath: '/test.pdf', totalPages: 10, metadata: { name: 'Test Doc' }
      });
      const result = readerReducer(initialReaderState, action);
      expect(result.documentId).toBe('123');
      expect(result.filePath).toBe('/test.pdf');
      expect(result.fileName).toBe('Test Doc');
      expect(result.totalPages).toBe(10);
      expect(result.currentPage).toBe(1);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should derive fileName from filePath when metadata name absent', () => {
      const action = ViewerActions.openDocumentSuccess({
        documentId: '1', filePath: '/path/to/report.pdf', totalPages: 5, metadata: {}
      });
      const result = readerReducer(initialReaderState, action);
      expect(result.fileName).toBe('report.pdf');
    });

    it('should set error on openDocumentFailure', () => {
      const action = ViewerActions.openDocumentFailure({ error: 'File not found' });
      const result = readerReducer(initialReaderState, action);
      expect(result.loading).toBe(false);
      expect(result.error).toBe('File not found');
    });
  });

  describe('closeDocument', () => {
    it('should reset state to initial', () => {
      const populated = generateState({ documentId: '123', totalPages: 10, currentPage: 5 });
      const action = ViewerActions.closeDocument();
      const result = readerReducer(populated, action);
      expect(result).toEqual(initialReaderState);
    });
  });

  describe('setCurrentPage', () => {
    it('should update current page', () => {
      const state = generateState({ totalPages: 10 });
      const action = ViewerActions.setCurrentPage({ page: 5 });
      const result = readerReducer(state, action);
      expect(result.currentPage).toBe(5);
    });

    it('should clamp page below 1 to 1', () => {
      const state = generateState({ totalPages: 10 });
      const action = ViewerActions.setCurrentPage({ page: 0 });
      const result = readerReducer(state, action);
      expect(result.currentPage).toBe(1);
    });

    it('should clamp page above total to total', () => {
      const state = generateState({ totalPages: 10 });
      const action = ViewerActions.setCurrentPage({ page: 100 });
      const result = readerReducer(state, action);
      expect(result.currentPage).toBe(10);
    });

    it('should handle totalPages 0 gracefully', () => {
      const state = generateState({ totalPages: 0 });
      const action = ViewerActions.setCurrentPage({ page: 5 });
      const result = readerReducer(state, action);
      expect(result.currentPage).toBe(1);
    });
  });

  describe('nextPage / previousPage', () => {
    it('should increment page', () => {
      const state = generateState({ totalPages: 10, currentPage: 3 });
      const result = readerReducer(state, ViewerActions.nextPage());
      expect(result.currentPage).toBe(4);
    });

    it('should not exceed totalPages on nextPage', () => {
      const state = generateState({ totalPages: 10, currentPage: 10 });
      const result = readerReducer(state, ViewerActions.nextPage());
      expect(result.currentPage).toBe(10);
    });

    it('should decrement page', () => {
      const state = generateState({ totalPages: 10, currentPage: 5 });
      const result = readerReducer(state, ViewerActions.previousPage());
      expect(result.currentPage).toBe(4);
    });

    it('should not go below 1 on previousPage', () => {
      const state = generateState({ totalPages: 10, currentPage: 1 });
      const result = readerReducer(state, ViewerActions.previousPage());
      expect(result.currentPage).toBe(1);
    });
  });

  describe('firstPage / lastPage', () => {
    it('should set page to 1', () => {
      const state = generateState({ totalPages: 10, currentPage: 8 });
      const result = readerReducer(state, ViewerActions.firstPage());
      expect(result.currentPage).toBe(1);
    });

    it('should set page to totalPages', () => {
      const state = generateState({ totalPages: 10, currentPage: 1 });
      const result = readerReducer(state, ViewerActions.lastPage());
      expect(result.currentPage).toBe(10);
    });
  });

  describe('zoomIn / zoomOut', () => {
    it('should increase zoom by 0.25', () => {
      const state = generateState({ zoom: 1 });
      const result = readerReducer(state, ViewerActions.zoomIn());
      expect(result.zoom).toBe(1.25);
    });

    it('should decrease zoom by 0.25', () => {
      const state = generateState({ zoom: 2 });
      const result = readerReducer(state, ViewerActions.zoomOut());
      expect(result.zoom).toBe(1.75);
    });

    it('should not zoom below 0.1', () => {
      const state = generateState({ zoom: 0.1 });
      const result = readerReducer(state, ViewerActions.zoomOut());
      expect(result.zoom).toBe(0.1);
    });

    it('should not zoom above 10', () => {
      const state = generateState({ zoom: 9.9 });
      const result = readerReducer(state, ViewerActions.zoomIn());
      expect(result.zoom).toBe(10);
    });
  });

  describe('setZoom', () => {
    it('should set zoom to the given value', () => {
      const action = ViewerActions.setZoom({ zoom: 2.5 });
      const result = readerReducer(initialReaderState, action);
      expect(result.zoom).toBe(2.5);
    });

    it('should clamp zoom below 0.1', () => {
      const action = ViewerActions.setZoom({ zoom: 0.01 });
      const result = readerReducer(initialReaderState, action);
      expect(result.zoom).toBe(0.1);
    });

    it('should clamp zoom above 10', () => {
      const action = ViewerActions.setZoom({ zoom: 20 });
      const result = readerReducer(initialReaderState, action);
      expect(result.zoom).toBe(10);
    });
  });

  describe('zoom presets', () => {
    it('zoomToFit sets zoom to 1', () => {
      const state = generateState({ zoom: 3 });
      const result = readerReducer(state, ViewerActions.zoomToFit());
      expect(result.zoom).toBe(1);
    });

    it('zoomToWidth sets zoom to 1.5', () => {
      const result = readerReducer(initialReaderState, ViewerActions.zoomToWidth());
      expect(result.zoom).toBe(1.5);
    });

    it('zoomToHeight sets zoom to 1.25', () => {
      const result = readerReducer(initialReaderState, ViewerActions.zoomToHeight());
      expect(result.zoom).toBe(1.25);
    });

    it('zoomToActual sets zoom to 1', () => {
      const state = generateState({ zoom: 2 });
      const result = readerReducer(state, ViewerActions.zoomToActual());
      expect(result.zoom).toBe(1);
    });

    it('zoomToCustom sets zoom to the specified value', () => {
      const result = readerReducer(initialReaderState, ViewerActions.zoomToCustom({ zoom: 3.5 }));
      expect(result.zoom).toBe(3.5);
    });
  });

  describe('setViewMode', () => {
    it('should change view mode', () => {
      const action = ViewerActions.setViewMode({ mode: 'continuous' });
      const result = readerReducer(initialReaderState, action);
      expect(result.viewMode).toBe('continuous');
    });
  });

  describe('setReadingMode', () => {
    it('should change reading mode', () => {
      const action = ViewerActions.setReadingMode({ mode: 'dark' });
      const result = readerReducer(initialReaderState, action);
      expect(result.readingMode).toBe('dark');
    });
  });

  describe('theme modes', () => {
    it('setDarkMode sets darkMode and readingMode', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setDarkMode({ enabled: true }));
      expect(result.darkMode).toBe(true);
      expect(result.readingMode).toBe('dark');
    });

    it('setSepiaMode sets sepiaMode and readingMode', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setSepiaMode({ enabled: true }));
      expect(result.sepiaMode).toBe(true);
      expect(result.readingMode).toBe('sepia');
    });

    it('setHighContrast sets highContrast and readingMode', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setHighContrast({ enabled: true }));
      expect(result.highContrast).toBe(true);
      expect(result.readingMode).toBe('high-contrast');
    });

    it('setNightMode sets nightMode and readingMode', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setNightMode({ enabled: true }));
      expect(result.nightMode).toBe(true);
      expect(result.readingMode).toBe('night');
    });

    it('setCustomBackground sets customBackground and readingMode', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setCustomBackground({ color: '#f0f0f0' }));
      expect(result.customBackground).toBe('#f0f0f0');
      expect(result.readingMode).toBe('custom');
    });

    it('setCustomPageColor sets customPageColor', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setCustomPageColor({ color: '#ffffff' }));
      expect(result.customPageColor).toBe('#ffffff');
    });
  });

  describe('toggleSidebar', () => {
    it('should flip sidebarOpen from true to false', () => {
      const state = generateState({ sidebarOpen: true });
      const result = readerReducer(state, ViewerActions.toggleSidebar());
      expect(result.sidebarOpen).toBe(false);
    });

    it('should flip sidebarOpen from false to true', () => {
      const state = generateState({ sidebarOpen: false });
      const result = readerReducer(state, ViewerActions.toggleSidebar());
      expect(result.sidebarOpen).toBe(true);
    });
  });

  describe('setSidebarTab', () => {
    it('should change sidebar tab', () => {
      const action = ViewerActions.setSidebarTab({ tab: 'bookmarks' });
      const result = readerReducer(initialReaderState, action);
      expect(result.sidebarTab).toBe('bookmarks');
    });
  });

  describe('setSidebarOpen', () => {
    it('should set sidebar open state', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setSidebarOpen({ open: false }));
      expect(result.sidebarOpen).toBe(false);
    });
  });

  describe('setSidebarWidth', () => {
    it('should clamp width between 180 and 600', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setSidebarWidth({ width: 100 }));
      expect(result.sidebarWidth).toBe(180);
    });

    it('should set width within bounds', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setSidebarWidth({ width: 300 }));
      expect(result.sidebarWidth).toBe(300);
    });

    it('should cap at 600', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setSidebarWidth({ width: 700 }));
      expect(result.sidebarWidth).toBe(600);
    });
  });

  describe('toggleFullscreen', () => {
    it('should flip fullscreen state', () => {
      const state = generateState({ fullscreen: false });
      const result = readerReducer(state, ViewerActions.toggleFullscreen());
      expect(result.fullscreen).toBe(true);
    });
  });

  describe('setFullscreen', () => {
    it('should set fullscreen to given value', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setFullscreen({ fullscreen: true }));
      expect(result.fullscreen).toBe(true);
    });
  });

  describe('rotation', () => {
    it('rotateClockwise should increment by 90', () => {
      const result = readerReducer(initialReaderState, ViewerActions.rotateClockwise());
      expect(result.rotation).toBe(90);
    });

    it('rotateCounterClockwise should decrement by 90', () => {
      const state = generateState({ rotation: 90 });
      const result = readerReducer(state, ViewerActions.rotateCounterClockwise());
      expect(result.rotation).toBe(0);
    });

    it('should wrap around correctly (360 -> 0)', () => {
      const state = generateState({ rotation: 270 });
      const result = readerReducer(state, ViewerActions.rotateClockwise());
      expect(result.rotation).toBe(0);
    });

    it('setRotation should set to the given value', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setRotation({ rotation: 180 }));
      expect(result.rotation).toBe(180);
    });
  });

  describe('renderPage', () => {
    it('should add page to loadingPages', () => {
      const state = generateState({ loadingPages: new Set() });
      const result = readerReducer(state, ViewerActions.renderPage({ filePath: '/test.pdf', pageNumber: 3, scale: 1 }));
      expect(result.loadingPages.has(3)).toBe(true);
    });
  });

  describe('renderPageSuccess', () => {
    it('should store image and remove from loadingPages', () => {
      const state = generateState({ loadingPages: new Set([3]) });
      const result = readerReducer(state, ViewerActions.renderPageSuccess({ pageNumber: 3, imageData: 'data:image/png;base64,abc' }));
      expect(result.pageImages[3]).toBe('data:image/png;base64,abc');
      expect(result.loadingPages.has(3)).toBe(false);
    });
  });

  describe('renderPageFailure', () => {
    it('should remove from loadingPages', () => {
      const state = generateState({ loadingPages: new Set([3]) });
      const result = readerReducer(state, ViewerActions.renderPageFailure({ pageNumber: 3, error: 'fail' }));
      expect(result.loadingPages.has(3)).toBe(false);
    });
  });

  describe('loadThumbnailSuccess', () => {
    it('should store thumbnail', () => {
      const result = readerReducer(initialReaderState, ViewerActions.loadThumbnailSuccess({ pageNumber: 1, imageData: 'data:image/png;base64,thumb' }));
      expect(result.thumbnails[1]).toBe('data:image/png;base64,thumb');
    });
  });

  describe('search', () => {
    it('searchDocument should set query and reset match counts', () => {
      const state = generateState({ searchQuery: '', searchCurrentMatch: 5, searchTotalResults: 10 });
      const result = readerReducer(state, ViewerActions.searchDocument({ query: 'hello' }));
      expect(result.searchQuery).toBe('hello');
      expect(result.searchCurrentMatch).toBe(0);
      expect(result.searchTotalResults).toBe(0);
    });

    it('searchDocumentSuccess should update results', () => {
      const results = { totalResults: 3, results: [{ pageNumber: 1, matchIndex: 0, context: 'hello world', startIndex: 0, endIndex: 5, bounds: [] }] };
      const result = readerReducer(initialReaderState, ViewerActions.searchDocumentSuccess({ results }));
      expect(result.searchResults).toBe(results);
      expect(result.searchTotalResults).toBe(3);
      expect(result.searchCurrentMatch).toBe(1);
    });

    it('openSearch should set searchOpen', () => {
      const result = readerReducer(initialReaderState, ViewerActions.openSearch());
      expect(result.searchOpen).toBe(true);
    });

    it('closeSearch should reset search state', () => {
      const state = generateState({ searchOpen: true, searchQuery: 'test', searchResults: {} as any, searchCurrentMatch: 2, searchTotalResults: 5 });
      const result = readerReducer(state, ViewerActions.closeSearch());
      expect(result.searchOpen).toBe(false);
      expect(result.searchQuery).toBe('');
      expect(result.searchResults).toBeNull();
      expect(result.searchCurrentMatch).toBe(0);
      expect(result.searchTotalResults).toBe(0);
    });

    it('clearSearch should clear search state', () => {
      const state = generateState({ searchQuery: 'test', searchResults: {} as any, searchCurrentMatch: 1, searchTotalResults: 5 });
      const result = readerReducer(state, ViewerActions.clearSearch());
      expect(result.searchQuery).toBe('');
      expect(result.searchResults).toBeNull();
      expect(result.searchCurrentMatch).toBe(0);
      expect(result.searchTotalResults).toBe(0);
    });
  });

  describe('active tool', () => {
    it('setActiveTool should change tool', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setActiveTool({ tool: 'highlight' }));
      expect(result.activeTool).toBe('highlight');
    });

    it('setActiveTool with null should clear tool', () => {
      const state = generateState({ activeTool: 'highlight' });
      const result = readerReducer(state, ViewerActions.setActiveTool({ tool: null }));
      expect(result.activeTool).toBeNull();
    });

    it('setActiveColor should change color', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setActiveColor({ color: '#ff0000' }));
      expect(result.activeColor).toBe('#ff0000');
    });

    it('setActiveOpacity should clamp between 0 and 1', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setActiveOpacity({ opacity: 2 }));
      expect(result.activeOpacity).toBe(1);
      const result2 = readerReducer(initialReaderState, ViewerActions.setActiveOpacity({ opacity: -1 }));
      expect(result2.activeOpacity).toBe(0);
    });

    it('setActiveLineWidth should clamp between 0.5 and 50', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setActiveLineWidth({ width: 0 }));
      expect(result.activeLineWidth).toBe(0.5);
      const result2 = readerReducer(initialReaderState, ViewerActions.setActiveLineWidth({ width: 100 }));
      expect(result2.activeLineWidth).toBe(50);
    });

    it('setActiveFontSize should clamp between 6 and 72', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setActiveFontSize({ size: 2 }));
      expect(result.activeFontSize).toBe(6);
      const result2 = readerReducer(initialReaderState, ViewerActions.setActiveFontSize({ size: 100 }));
      expect(result2.activeFontSize).toBe(72);
    });

    it('setActiveFontFamily should change font family', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setActiveFontFamily({ family: 'Arial' }));
      expect(result.activeFontFamily).toBe('Arial');
    });
  });

  describe('annotations', () => {
    const mockAnnotation: Annotation = {
      id: 'ann-1', documentId: 'doc-1', pageNumber: 2, type: 'highlight',
      x: 10, y: 20, width: 100, height: 30, color: '#ff0', opacity: 0.5,
      lineWidth: 2, content: 'note', createdAt: '2024-01-01', updatedAt: '2024-01-01', locked: false
    };
    const mockAnnotation2: Annotation = {
      id: 'ann-2', documentId: 'doc-1', pageNumber: 5, type: 'underline',
      x: 0, y: 0, width: 50, height: 10, color: '#00f', opacity: 0.3,
      lineWidth: 1, content: '', createdAt: '2024-01-02', updatedAt: '2024-01-02', locked: false
    };

    it('loadAnnotationsSuccess should set annotations and filter by current page', () => {
      const state = generateState({ currentPage: 2 });
      const result = readerReducer(state, ViewerActions.loadAnnotationsSuccess({ annotations: [mockAnnotation, mockAnnotation2] }));
      expect(result.annotations).toEqual([mockAnnotation, mockAnnotation2]);
      expect(result.currentPageAnnotations).toEqual([mockAnnotation]);
      expect(result.loading).toBe(false);
    });

    it('createAnnotationSuccess should add annotation to list', () => {
      const state = generateState({ annotations: [], currentPageAnnotations: [], currentPage: 2 });
      const result = readerReducer(state, ViewerActions.createAnnotationSuccess({ annotation: mockAnnotation }));
      expect(result.annotations).toEqual([mockAnnotation]);
      expect(result.currentPageAnnotations).toEqual([mockAnnotation]);
      expect(result.selectedAnnotation).toEqual(mockAnnotation);
      expect(result.loading).toBe(false);
    });

    it('createAnnotationSuccess should not add to currentPageAnnotations if page differs', () => {
      const state = generateState({ annotations: [], currentPageAnnotations: [], currentPage: 3 });
      const result = readerReducer(state, ViewerActions.createAnnotationSuccess({ annotation: mockAnnotation }));
      expect(result.annotations).toEqual([mockAnnotation]);
      expect(result.currentPageAnnotations).toEqual([]);
    });

    it('updateAnnotationSuccess should update annotation in lists', () => {
      const updated = { ...mockAnnotation, content: 'updated' };
      const state = generateState({ annotations: [mockAnnotation], currentPageAnnotations: [mockAnnotation], currentPage: 2 });
      const result = readerReducer(state, ViewerActions.updateAnnotationSuccess({ annotation: updated }));
      expect(result.annotations[0].content).toBe('updated');
      expect(result.currentPageAnnotations[0].content).toBe('updated');
    });

    it('deleteAnnotationSuccess should remove annotation', () => {
      const state = generateState({ annotations: [mockAnnotation, mockAnnotation2], currentPageAnnotations: [mockAnnotation], currentPage: 2 });
      const result = readerReducer(state, ViewerActions.deleteAnnotationSuccess({ id: 'ann-1' }));
      expect(result.annotations.length).toBe(1);
      expect(result.annotations[0].id).toBe('ann-2');
      expect(result.currentPageAnnotations.length).toBe(0);
    });

    it('selectAnnotation should set selectedAnnotation', () => {
      const result = readerReducer(initialReaderState, ViewerActions.selectAnnotation({ annotation: mockAnnotation }));
      expect(result.selectedAnnotation).toEqual(mockAnnotation);
    });

    it('selectAnnotation with null should clear', () => {
      const state = generateState({ selectedAnnotation: mockAnnotation });
      const result = readerReducer(state, ViewerActions.selectAnnotation({ annotation: null }));
      expect(result.selectedAnnotation).toBeNull();
    });
  });

  describe('highlights', () => {
    const mockHighlight: Highlight = {
      id: 'hl-1', documentId: 'doc-1', pageNumber: 2, color: '#ff0',
      opacity: 0.4, quads: [{ x: 0, y: 0, width: 100, height: 20 }],
      content: 'text', note: '', createdAt: '2024-01-01', updatedAt: '2024-01-01'
    };

    it('createHighlightSuccess should add highlight', () => {
      const state = generateState({ highlights: [], currentPageHighlights: [], currentPage: 2 });
      const result = readerReducer(state, ViewerActions.createHighlightSuccess({ highlight: mockHighlight }));
      expect(result.highlights).toEqual([mockHighlight]);
      expect(result.currentPageHighlights).toEqual([mockHighlight]);
    });

    it('deleteHighlightSuccess should remove highlight', () => {
      const state = generateState({ highlights: [mockHighlight], currentPageHighlights: [mockHighlight] });
      const result = readerReducer(state, ViewerActions.deleteHighlightSuccess({ id: 'hl-1' }));
      expect(result.highlights.length).toBe(0);
    });
  });

  describe('bookmarks', () => {
    const mockBookmark: Bookmark = {
      id: 'bm-1', documentId: 'doc-1', pageNumber: 3, title: 'Page 3',
      color: '#ff0', favorite: false, sortOrder: 1, createdAt: '2024-01-01'
    };

    it('createBookmarkSuccess should add bookmark', () => {
      const state = generateState({ bookmarks: [] });
      const result = readerReducer(state, ViewerActions.createBookmarkSuccess({ bookmark: mockBookmark }));
      expect(result.bookmarks).toEqual([mockBookmark]);
    });

    it('deleteBookmarkSuccess should remove bookmark', () => {
      const state = generateState({ bookmarks: [mockBookmark] });
      const result = readerReducer(state, ViewerActions.deleteBookmarkSuccess({ id: 'bm-1' }));
      expect(result.bookmarks.length).toBe(0);
    });

    it('toggleFavoriteBookmark should toggle favorite flag', () => {
      const state = generateState({ bookmarks: [mockBookmark] });
      const result = readerReducer(state, ViewerActions.toggleFavoriteBookmark({ id: 'bm-1' }));
      expect(result.bookmarks[0].favorite).toBe(true);
      const result2 = readerReducer(result, ViewerActions.toggleFavoriteBookmark({ id: 'bm-1' }));
      expect(result2.bookmarks[0].favorite).toBe(false);
    });
  });

  describe('comments', () => {
    const mockComment: Comment = {
      id: 'cm-1', documentId: 'doc-1', pageNumber: 2, annotationId: '',
      author: 'User', content: 'Great!', resolved: false,
      createdAt: '2024-01-01', updatedAt: '2024-01-01'
    };

    it('createCommentSuccess should add comment', () => {
      const state = generateState({ comments: [] });
      const result = readerReducer(state, ViewerActions.createCommentSuccess({ comment: mockComment }));
      expect(result.comments).toEqual([mockComment]);
    });

    it('deleteCommentSuccess should remove comment', () => {
      const state = generateState({ comments: [mockComment] });
      const result = readerReducer(state, ViewerActions.deleteCommentSuccess({ id: 'cm-1' }));
      expect(result.comments.length).toBe(0);
    });

    it('resolveComment should set resolved to true', () => {
      const state = generateState({ comments: [mockComment] });
      const result = readerReducer(state, ViewerActions.resolveComment({ id: 'cm-1' }));
      expect(result.comments[0].resolved).toBe(true);
    });

    it('reopenComment should set resolved to false', () => {
      const state = generateState({ comments: [{ ...mockComment, resolved: true }] });
      const result = readerReducer(state, ViewerActions.reopenComment({ id: 'cm-1' }));
      expect(result.comments[0].resolved).toBe(false);
    });
  });

  describe('drawings', () => {
    const mockDrawing: Drawing = {
      id: 'dr-1', documentId: 'doc-1', pageNumber: 2, tool: 'pen',
      path: [{ x: 0, y: 0 }], color: '#000', opacity: 1, lineWidth: 2,
      fillColor: '', createdAt: '2024-01-01'
    };

    it('createDrawingSuccess should add drawing', () => {
      const state = generateState({ drawings: [] });
      const result = readerReducer(state, ViewerActions.createDrawingSuccess({ drawing: mockDrawing }));
      expect(result.drawings).toEqual([mockDrawing]);
    });

    it('deleteDrawingSuccess should remove drawing', () => {
      const state = generateState({ drawings: [mockDrawing] });
      const result = readerReducer(state, ViewerActions.deleteDrawingSuccess({ id: 'dr-1' }));
      expect(result.drawings.length).toBe(0);
    });

    it('clearPageDrawings should remove drawings for page', () => {
      const d2 = { ...mockDrawing, id: 'dr-2', pageNumber: 5 };
      const state = generateState({ drawings: [mockDrawing, d2] });
      const result = readerReducer(state, ViewerActions.clearPageDrawings({ pageNumber: 2 }));
      expect(result.drawings).toEqual([d2]);
    });
  });

  describe('undo / redo', () => {
    it('undo should set canUndo false and canRedo true', () => {
      const state = generateState({ canUndo: true, canRedo: false });
      const result = readerReducer(state, ViewerActions.undo());
      expect(result.canUndo).toBe(false);
      expect(result.canRedo).toBe(true);
    });

    it('redo should set canUndo true and canRedo false', () => {
      const state = generateState({ canUndo: false, canRedo: true });
      const result = readerReducer(state, ViewerActions.redo());
      expect(result.canUndo).toBe(true);
      expect(result.canRedo).toBe(false);
    });
  });

  describe('loading / error', () => {
    it('should set loading true on loading actions', () => {
      const result = readerReducer(initialReaderState, ViewerActions.loadAnnotations());
      expect(result.loading).toBe(true);
    });

    it('should set error on failure actions', () => {
      const result = readerReducer(initialReaderState, ViewerActions.loadAnnotationsFailure({ error: 'Failed' }));
      expect(result.loading).toBe(false);
      expect(result.error).toBe('Failed');
    });

    it('clearError should nullify error', () => {
      const state = generateState({ error: 'Some error' });
      const result = readerReducer(state, ViewerActions.clearError());
      expect(result.error).toBeNull();
    });
  });

  describe('saveDocument', () => {
    it('should set loading on saveDocument', () => {
      const result = readerReducer(initialReaderState, ViewerActions.saveDocument({}));
      expect(result.loading).toBe(true);
    });

    it('saveDocumentSuccess should clear loading', () => {
      const state = generateState({ loading: true });
      const result = readerReducer(state, ViewerActions.saveDocumentSuccess());
      expect(result.loading).toBe(false);
    });
  });

  describe('scrollPosition / windowSize', () => {
    it('setScrollPosition should update scroll pos', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setScrollPosition({ x: 100, y: 200 }));
      expect(result.scrollPosition).toEqual({ x: 100, y: 200 });
    });

    it('setWindowSize should update window size', () => {
      const result = readerReducer(initialReaderState, ViewerActions.setWindowSize({ width: 1920, height: 1080 }));
      expect(result.windowSize).toEqual({ width: 1920, height: 1080 });
    });
  });

  describe('formFields', () => {
    it('updateFormField should update field value', () => {
      const field = { id: 'f1', documentId: 'doc-1', pageNumber: 1, type: 'text', name: 'Name', value: '', defaultValue: '', x: 0, y: 0, width: 100, height: 20, required: false, readOnly: false };
      const state = generateState({ formFields: [field] });
      const result = readerReducer(state, ViewerActions.updateFormField({ id: 'f1', value: 'John' }));
      expect(result.formFields[0].value).toBe('John');
    });
  });

  describe('print dialog', () => {
    it('openPrintDialog should set printDialogOpen to true', () => {
      const result = readerReducer(initialReaderState, ViewerActions.openPrintDialog());
      expect(result.printDialogOpen).toBe(true);
    });
    it('closePrintDialog should set printDialogOpen to false', () => {
      const state = generateState({ printDialogOpen: true });
      const result = readerReducer(state, ViewerActions.closePrintDialog());
      expect(result.printDialogOpen).toBe(false);
    });
  });

  describe('smart resume', () => {
    it('smartResumeDataLoaded should store data and show dialog', () => {
      const data = { documentId: 'doc-1', lastPage: 5, lastReadAt: '2024-01-01', zoom: 1, theme: 'light', sidebarOpen: true, sidebarTab: 'thumbnails', scrollPosition: { x: 0, y: 0 }, windowSize: { width: 1024, height: 768 }, readingMode: 'normal' };
      const result = readerReducer(initialReaderState, ViewerActions.smartResumeDataLoaded({ data }));
      expect(result.smartResumeData).toEqual(data);
      expect(result.showResumeDialog).toBe(true);
    });

    it('resumeFromPage should set page and hide dialog', () => {
      const state = generateState({ totalPages: 10, currentPage: 1, showResumeDialog: true });
      const result = readerReducer(state, ViewerActions.resumeFromPage({ page: 7 }));
      expect(result.currentPage).toBe(7);
      expect(result.showResumeDialog).toBe(false);
    });

    it('startOver should reset to page 1 and hide dialog', () => {
      const state = generateState({ currentPage: 7, showResumeDialog: true });
      const result = readerReducer(state, ViewerActions.startOver());
      expect(result.currentPage).toBe(1);
      expect(result.showResumeDialog).toBe(false);
    });
  });

  describe('duplicateAnnotation', () => {
    it('should duplicate an annotation with a new id', () => {
      const ann: Annotation = { id: 'ann-1', documentId: 'doc-1', pageNumber: 2, type: 'highlight', x: 10, y: 20, width: 100, height: 30, color: '#ff0', opacity: 0.5, lineWidth: 2, content: 'note', createdAt: '2024-01-01', updatedAt: '2024-01-01', locked: false };
      const state = generateState({ annotations: [ann], currentPage: 2, currentPageAnnotations: [ann] });
      const result = readerReducer(state, ViewerActions.duplicateAnnotation({ id: 'ann-1' }));
      expect(result.annotations.length).toBe(2);
      expect(result.annotations[0].id).toBe('ann-1');
      expect(result.annotations[1].id).not.toBe('ann-1');
      expect(result.annotations[1].pageNumber).toBe(2);
      expect(result.currentPageAnnotations.length).toBe(2);
    });
  });
});
