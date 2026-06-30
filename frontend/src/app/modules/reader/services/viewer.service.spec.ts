import { TestBed } from '@angular/core/testing';
import { ViewerService, DocumentInfoDto, AnnotationDto, HighlightDto, BookmarkDto, CommentDto, DrawingDto, SearchResultDto, SearchOptions, SmartResumeData, ReadingSession, FormFieldDto, PrintConfigDto, ViewerStateDto } from './viewer.service';
import { ViewerHttpService } from './viewer-http.service';
import { of, throwError } from 'rxjs';

describe('ViewerService', () => {
  let service: ViewerService;
  let httpSpy: jasmine.SpyObj<ViewerHttpService>;

  function setup() {
    const spy = jasmine.createSpyObj('ViewerHttpService', [
      'get', 'post', 'put', 'delete', 'upload', 'blobToBase64', 'toParams'
    ]);
    spy.toParams.and.returnValue({} as any);
    TestBed.configureTestingModule({
      providers: [
        ViewerService,
        { provide: ViewerHttpService, useValue: spy }
      ]
    });
    return { service: TestBed.inject(ViewerService), httpSpy: spy };
  }

  beforeEach(() => {
    const ctx = setup();
    service = ctx.service;
    httpSpy = ctx.httpSpy;
  });

  describe('openDocument', () => {
    it('should call POST /open with filePath and password', () => {
      httpSpy.post.and.returnValue(of({ id: 'doc-1' }));
      service.openDocument('/test.pdf', 'secret').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/open', { filePath: '/test.pdf', password: 'secret' });
    });

    it('should call POST /open without password', () => {
      httpSpy.post.and.returnValue(of({}));
      service.openDocument('/test.pdf').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/open', { filePath: '/test.pdf', password: undefined });
    });
  });

  describe('closeDocument', () => {
    it('should call POST /close with filePath', () => {
      httpSpy.post.and.returnValue(of({}));
      service.closeDocument('/test.pdf').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/close', { filePath: '/test.pdf' });
    });
  });

  describe('renderPage', () => {
    it('should call GET /page/render with params and blob response', () => {
      const blob = new Blob(['fake'], { type: 'image/png' });
      httpSpy.get.and.returnValue(of(blob));
      service.renderPage('/test.pdf', 3, 1.5, 'high').subscribe(res => {
        expect(res).toBe(blob);
      });
      expect(httpSpy.get).toHaveBeenCalledWith(
        '/page/render',
        jasmine.any(Object),
        'blob'
      );
      expect(httpSpy.toParams).toHaveBeenCalledWith({
        filePath: '/test.pdf', pageNumber: 3, scale: 1.5, quality: 'high'
      });
    });

    it('should omit optional scale and quality when not provided', () => {
      httpSpy.get.and.returnValue(of(new Blob()));
      service.renderPage('/test.pdf', 1).subscribe();
      expect(httpSpy.toParams).toHaveBeenCalledWith({
        filePath: '/test.pdf', pageNumber: 1, scale: undefined, quality: undefined
      });
    });
  });

  describe('renderPageAsBase64', () => {
    it('should fetch blob and convert to base64', () => {
      const blob = new Blob(['data']);
      httpSpy.get.and.returnValue(of(blob));
      httpSpy.blobToBase64.and.returnValue(of('data:image/png;base64,abc'));
      service.renderPageAsBase64('/test.pdf', 1).subscribe(res => {
        expect(res).toBe('data:image/png;base64,abc');
      });
      expect(httpSpy.blobToBase64).toHaveBeenCalledWith(blob);
    });
  });

  describe('renderThumbnail', () => {
    it('should call GET /page/thumbnail with blob response', () => {
      httpSpy.get.and.returnValue(of(new Blob()));
      service.renderThumbnail('/test.pdf', 2).subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        '/page/thumbnail',
        jasmine.any(Object),
        'blob'
      );
    });
  });

  describe('getDocumentInfo', () => {
    it('should call GET /info and return DocumentInfoDto', () => {
      const info: DocumentInfoDto = { id: 'doc-1', name: 'test', filePath: '/test.pdf', fileSize: 1024, pageCount: 10, encrypted: false };
      httpSpy.get.and.returnValue(of(info));
      service.getDocumentInfo('/test.pdf').subscribe(res => {
        expect(res).toEqual(info);
      });
      expect(httpSpy.get).toHaveBeenCalledWith('/info', jasmine.any(Object));
    });
  });

  describe('getPageDimensions', () => {
    it('should call GET /page/dimensions', () => {
      httpSpy.get.and.returnValue(of({ width: 612, height: 792 }));
      service.getPageDimensions('/test.pdf', 1).subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith('/page/dimensions', jasmine.any(Object));
    });
  });

  describe('search', () => {
    it('should call GET /search with query params and options', () => {
      httpSpy.get.and.returnValue(of({ totalResults: 1, results: [] }));
      const options: SearchOptions = { caseSensitive: true, wholeWord: false, regex: false };
      service.search('hello', 'doc-1', options).subscribe();
      expect(httpSpy.toParams).toHaveBeenCalledWith({
        query: 'hello', documentId: 'doc-1', caseSensitive: true, wholeWord: false, regex: false
      });
      expect(httpSpy.get).toHaveBeenCalledWith('/search', jasmine.any(Object));
    });

    it('should work without options', () => {
      httpSpy.get.and.returnValue(of({ totalResults: 0, results: [] }));
      service.search('test', 'doc-1').subscribe();
      expect(httpSpy.toParams).toHaveBeenCalledWith({
        query: 'test', documentId: 'doc-1'
      });
    });
  });

  describe('createAnnotation', () => {
    it('should call POST /annotations with annotation payload', () => {
      const dto: Partial<AnnotationDto> = { documentId: 'doc-1', pageNumber: 1, annotationType: 'HIGHLIGHT', color: '#ff0' };
      const response: AnnotationDto = { id: 'ann-1', documentId: 'doc-1', pageNumber: 1, annotationType: 'HIGHLIGHT', color: '#ff0', hidden: false, createdAt: '', updatedAt: '' };
      httpSpy.post.and.returnValue(of(response));
      service.createAnnotation(dto).subscribe(res => {
        expect(res).toEqual(response);
      });
      expect(httpSpy.post).toHaveBeenCalledWith('/annotations', dto);
    });
  });

  describe('createHighlight', () => {
    it('should call POST /highlights', () => {
      const dto: Partial<HighlightDto> = { documentId: 'doc-1', pageNumber: 2, color: '#ff0', opacity: 0.4, quads: [], content: '', note: '' };
      httpSpy.post.and.returnValue(of({ id: 'hl-1' } as HighlightDto));
      service.createHighlight(dto).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/highlights', dto);
    });
  });

  describe('getBookmarks', () => {
    it('should call GET /bookmarks with documentId', () => {
      httpSpy.get.and.returnValue(of([]));
      service.getBookmarks('doc-1').subscribe();
      expect(httpSpy.toParams).toHaveBeenCalledWith({ documentId: 'doc-1' });
      expect(httpSpy.get).toHaveBeenCalledWith('/bookmarks', jasmine.any(Object));
    });
  });

  describe('createBookmark', () => {
    it('should call POST /bookmarks', () => {
      httpSpy.post.and.returnValue(of({ id: 'bm-1' } as BookmarkDto));
      service.createBookmark({ documentId: 'doc-1', title: 'Page 3', pageNumber: 3 }).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/bookmarks', { documentId: 'doc-1', title: 'Page 3', pageNumber: 3 });
    });
  });

  describe('createComment', () => {
    it('should call POST /comments', () => {
      httpSpy.post.and.returnValue(of({ id: 'cm-1' } as CommentDto));
      service.createComment({ documentId: 'doc-1', pageNumber: 1, author: 'User', content: 'Nice' }).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/comments', { documentId: 'doc-1', pageNumber: 1, author: 'User', content: 'Nice' });
    });
  });

  describe('createDrawing', () => {
    it('should call POST /drawings', () => {
      httpSpy.post.and.returnValue(of({ id: 'dr-1' } as DrawingDto));
      service.createDrawing({ documentId: 'doc-1', pageNumber: 1, tool: 'pen', path: [], color: '#000', opacity: 1, lineWidth: 2 }).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/drawings', { documentId: 'doc-1', pageNumber: 1, tool: 'pen', path: [], color: '#000', opacity: 1, lineWidth: 2 });
    });
  });

  describe('updateAnnotation', () => {
    it('should call PUT /annotations/{id}', () => {
      httpSpy.put.and.returnValue(of({ id: 'ann-1' } as AnnotationDto));
      service.updateAnnotation('ann-1', { content: 'updated' }).subscribe();
      expect(httpSpy.put).toHaveBeenCalledWith('/annotations/ann-1', { content: 'updated' });
    });
  });

  describe('deleteAnnotation', () => {
    it('should call DELETE /annotations/{id}', () => {
      httpSpy.delete.and.returnValue(of(undefined));
      service.deleteAnnotation('ann-1').subscribe();
      expect(httpSpy.delete).toHaveBeenCalledWith('/annotations/ann-1');
    });
  });

  describe('deleteBookmark', () => {
    it('should call DELETE /bookmarks/{id}', () => {
      httpSpy.delete.and.returnValue(of(undefined));
      service.deleteBookmark('bm-1').subscribe();
      expect(httpSpy.delete).toHaveBeenCalledWith('/bookmarks/bm-1');
    });
  });

  describe('deleteComment', () => {
    it('should call DELETE /comments/{id}', () => {
      httpSpy.delete.and.returnValue(of(undefined));
      service.deleteComment('cm-1').subscribe();
      expect(httpSpy.delete).toHaveBeenCalledWith('/comments/cm-1');
    });
  });

  describe('deleteDrawing', () => {
    it('should call DELETE /drawings/{id}', () => {
      httpSpy.delete.and.returnValue(of(undefined));
      service.deleteDrawing('dr-1').subscribe();
      expect(httpSpy.delete).toHaveBeenCalledWith('/drawings/dr-1');
    });
  });

  describe('getDocumentMetadata', () => {
    it('should call GET /metadata', () => {
      httpSpy.get.and.returnValue(of({}));
      service.getDocumentMetadata('/test.pdf').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith('/metadata', jasmine.any(Object));
    });
  });

  describe('updateDocumentMetadata', () => {
    it('should call PUT /metadata', () => {
      httpSpy.put.and.returnValue(of({}));
      const meta = { title: 'Doc', author: 'Me' };
      service.updateDocumentMetadata('/test.pdf', meta).subscribe();
      expect(httpSpy.put).toHaveBeenCalledWith('/metadata', { filePath: '/test.pdf', metadata: meta });
    });
  });

  describe('saveDocument', () => {
    it('should call POST /save', () => {
      httpSpy.post.and.returnValue(of({}));
      service.saveDocument('/test.pdf', '/output.pdf').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/save', { filePath: '/test.pdf', outputPath: '/output.pdf' });
    });
  });

  describe('getNavigationHistory', () => {
    it('should call GET /navigate/history', () => {
      httpSpy.get.and.returnValue(of([]));
      service.getNavigationHistory('doc-1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith('/navigate/history', jasmine.any(Object));
    });
  });

  describe('getAnnotationsByStatus', () => {
    it('should call GET /annotations/by-status', () => {
      httpSpy.get.and.returnValue(of([]));
      service.getAnnotationsByStatus('doc-1', 'approved').subscribe();
      expect(httpSpy.toParams).toHaveBeenCalledWith({ documentId: 'doc-1', status: 'approved' });
    });
  });

  describe('form fields', () => {
    it('getFormFields should call GET /forms/fields', () => {
      httpSpy.get.and.returnValue(of([]));
      service.getFormFields('doc-1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith('/forms/fields', jasmine.any(Object));
    });

    it('saveFormData should call POST /forms/save', () => {
      httpSpy.post.and.returnValue(of(undefined));
      const fields: FormFieldDto[] = [];
      service.saveFormData('doc-1', fields).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/forms/save', { documentId: 'doc-1', fields });
    });

    it('resetForm should call POST /forms/reset', () => {
      httpSpy.post.and.returnValue(of(undefined));
      service.resetForm('doc-1').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/forms/reset', { documentId: 'doc-1' });
    });

    it('flattenForm should call POST /forms/flatten', () => {
      httpSpy.post.and.returnValue(of(undefined));
      service.flattenForm('doc-1').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/forms/flatten', { documentId: 'doc-1' });
    });
  });

  describe('getSmartResumeData', () => {
    it('should call GET /smart-resume', () => {
      httpSpy.get.and.returnValue(of({} as SmartResumeData));
      service.getSmartResumeData('doc-1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith('/smart-resume', jasmine.any(Object));
    });
  });

  describe('saveSmartResumeData', () => {
    it('should call POST /smart-resume', () => {
      httpSpy.post.and.returnValue(of(undefined));
      const data: SmartResumeData = { documentId: 'doc-1', lastPage: 5, lastReadAt: '', zoom: 1, theme: '', sidebarOpen: true, sidebarTab: '', scrollPosition: { x: 0, y: 0 }, windowSize: { width: 1024, height: 768 }, readingMode: '' };
      service.saveSmartResumeData(data).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/smart-resume', data);
    });
  });

  describe('startReadingSession', () => {
    it('should call POST /sessions/start', () => {
      httpSpy.post.and.returnValue(of({} as ReadingSession));
      service.startReadingSession('doc-1', 1).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/sessions/start', { documentId: 'doc-1', pageStart: 1 });
    });
  });

  describe('endReadingSession', () => {
    it('should call POST /sessions/{id}/end', () => {
      httpSpy.post.and.returnValue(of(undefined));
      service.endReadingSession('session-1').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/sessions/session-1/end');
    });
  });

  describe('print', () => {
    it('should call POST /print with blob response', () => {
      httpSpy.post.and.returnValue(of(new Blob()));
      const config: PrintConfigDto = { printer: 'PDF', copies: 1, collate: true, color: true, duplex: false };
      service.print(config).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/print', config, 'blob');
    });
  });

  describe('saveViewerState', () => {
    it('should call POST /state/save', () => {
      httpSpy.post.and.returnValue(of(undefined));
      const state: ViewerStateDto = { documentId: 'doc-1', userId: 'u1', currentPage: 1, zoom: 1, rotation: 0, viewMode: 'single', readingMode: 'normal', sidebarOpen: true, sidebarTab: 'thumbnails', sidebarWidth: 280, scrollPosition: { x: 0, y: 0 } };
      service.saveViewerState(state).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/state/save', state);
    });
  });

  describe('signatures', () => {
    it('getSignatures should call GET /signatures', () => {
      httpSpy.get.and.returnValue(of([]));
      service.getSignatures('u1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith('/signatures', jasmine.any(Object));
    });

    it('saveSignature should call POST /signatures', () => {
      httpSpy.post.and.returnValue(of({}));
      service.saveSignature({ userId: 'u1', label: 'Sig', type: 'drawn' }).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/signatures', { userId: 'u1', label: 'Sig', type: 'drawn' });
    });

    it('drawSignature should call POST /signatures/draw', () => {
      httpSpy.post.and.returnValue(of({}));
      service.drawSignature('u1', 'Sig', '<svg/>').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/signatures/draw', { userId: 'u1', label: 'Sig', type: 'drawn', svgData: '<svg/>' });
    });

    it('typeSignature should call POST /signatures/type', () => {
      httpSpy.post.and.returnValue(of({}));
      service.typeSignature('u1', 'Sig', 'John').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/signatures/type', { userId: 'u1', label: 'Sig', type: 'typed', text: 'John' });
    });

    it('uploadSignature should call POST /signatures/upload with FormData', () => {
      httpSpy.upload.and.returnValue(of({}));
      const file = new File([''], 'sig.png');
      service.uploadSignature('u1', 'Sig', file).subscribe();
      expect(httpSpy.upload).toHaveBeenCalledWith('/signatures/upload', jasmine.any(FormData));
    });

    it('reuseSignature should call POST /signatures/reuse', () => {
      httpSpy.post.and.returnValue(of({}));
      service.reuseSignature('sig-1', 'doc-1', 1, 100, 200).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith('/signatures/reuse', { signatureId: 'sig-1', documentId: 'doc-1', pageNumber: 1, x: 100, y: 200 });
    });
  });

  describe('error handling', () => {
    it('should propagate HTTP errors for getDocumentInfo', () => {
      const error = { status: 404, message: 'Not found' };
      httpSpy.get.and.returnValue(throwError(() => error));
      service.getDocumentInfo('/test.pdf').subscribe({
        error: (err) => {
          expect(err.message).toBe('Not found');
        }
      });
    });

    it('should propagate HTTP errors for createAnnotation', () => {
      const error = { status: 500, message: 'Server error' };
      httpSpy.post.and.returnValue(throwError(() => error));
      service.createAnnotation({}).subscribe({
        error: (err) => {
          expect(err.status).toBe(500);
        }
      });
    });

    it('should propagate HTTP errors for search', () => {
      const error = { status: 400, message: 'Bad request' };
      httpSpy.get.and.returnValue(throwError(() => error));
      service.search('test', 'doc-1').subscribe({
        error: (err) => {
          expect(err.status).toBe(400);
        }
      });
    });
  });
});
