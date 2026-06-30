import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewerPageComponent } from './viewer-page.component';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ViewerService } from '../../services/viewer.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  setZoom, zoomIn, zoomOut, openDocument,
  setFullscreen, setScrollPosition, setCurrentPage, undo, redo,
  setActiveTool, setActiveColor, openSearch,
  closeDocument, loadSmartResumeData
} from '../../../../core/store/reader/reader.actions';

describe('ViewerPageComponent', () => {
  let component: ViewerPageComponent;
  let fixture: ComponentFixture<ViewerPageComponent>;
  let storeSpy: jasmine.SpyObj<Store>;
  let viewerServiceSpy: jasmine.SpyObj<ViewerService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let storeSelectSubjects: Map<string, Subject<any>>;

  function mockSelect(selector: any): Subject<any> {
    const subj = new Subject<any>();
    storeSelectSubjects.set(selector.toString(), subj);
    return subj;
  }

  beforeEach(() => {
    storeSelectSubjects = new Map();

    const store = jasmine.createSpyObj('Store', ['dispatch', 'select']);
    store.select.and.callFake((selector: any) => {
      const subj = new Subject<any>();
      storeSelectSubjects.set(selector.toString(), subj);
      return subj.asObservable();
    });

    store.select.withArgs(jasmine.any(Function)).and.callFake((selector: any) => {
      const subj = new Subject<any>();
      storeSelectSubjects.set(selector.toString(), subj);
      return subj.asObservable();
    });

    const viewerService = jasmine.createSpyObj('ViewerService', [
      'getBookmarks', 'getAnnotations', 'getComments',
      'createAnnotation', 'deleteAnnotation', 'createComment',
      'updateComment', 'deleteComment', 'createBookmark', 'deleteBookmark'
    ]);
    viewerService.getBookmarks.and.returnValue(of([]));
    viewerService.getAnnotations.and.returnValue(of([]));
    viewerService.getComments.and.returnValue(of([]));

    const activatedRouteStub = {
      paramMap: of({ get: (key: string) => key === 'id' ? 'doc-123' : null }),
      queryParamMap: of({ get: () => null })
    };

    TestBed.configureTestingModule({
      declarations: [ViewerPageComponent],
      providers: [
        { provide: Store, useValue: store },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        { provide: MatDialog, useValue: jasmine.createSpyObj('MatDialog', ['open']) },
        { provide: MatSnackBar, useValue: jasmine.createSpyObj('MatSnackBar', ['open']) },
        { provide: ViewerService, useValue: viewerService },
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ViewerPageComponent);
    component = fixture.componentInstance;
    storeSpy = TestBed.inject(Store) as jasmine.SpyObj<Store>;
    viewerServiceSpy = TestBed.inject(ViewerService) as jasmine.SpyObj<ViewerService>;
    snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should dispatch loadSmartResumeData on init', () => {
      fixture.detectChanges();
      expect(storeSpy.dispatch).toHaveBeenCalledWith(
        loadSmartResumeData({ documentId: 'doc-123' })
      );
    });

    it('should dispatch openDocument when file query param is present', () => {
      const fileRoute = {
        paramMap: of({ get: () => 'doc-456' }),
        queryParamMap: of({ get: (key: string) => key === 'file' ? '/path/doc.pdf' : null })
      };
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        declarations: [ViewerPageComponent],
        providers: [
          { provide: Store, useValue: storeSpy },
          { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
          { provide: ActivatedRoute, useValue: fileRoute },
          { provide: MatDialog, useValue: jasmine.createSpyObj('MatDialog', ['open']) },
          { provide: MatSnackBar, useValue: snackBarSpy },
          { provide: ViewerService, useValue: viewerServiceSpy },
        ],
        schemas: [NO_ERRORS_SCHEMA]
      }).compileComponents();
      const f = TestBed.createComponent(ViewerPageComponent);
      f.detectChanges();
      expect(storeSpy.dispatch).toHaveBeenCalledWith(
        openDocument({ filePath: '/path/doc.pdf' })
      );
    });
  });

  describe('ngOnDestroy', () => {
    it('should dispatch closeDocument', () => {
      component.ngOnDestroy();
      expect(storeSpy.dispatch).toHaveBeenCalledWith(closeDocument());
    });

    it('should unsubscribe all subscriptions', () => {
      const sub = jasmine.createSpyObj('Subscription', ['unsubscribe']);
      component['subs'] = [sub];
      component.ngOnDestroy();
      expect(sub.unsubscribe).toHaveBeenCalled();
    });
  });

  describe('keyboard shortcuts', () => {
    function fireKey(key: string, ctrl = false, meta = false): void {
      document.dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey: ctrl, metaKey: meta, bubbles: true }));
    }

    beforeEach(() => {
      fixture.detectChanges();
    });

    it('Ctrl++ dispatches zoomIn', () => { fireKey('+', true); expect(storeSpy.dispatch).toHaveBeenCalledWith(zoomIn()); });
    it('Ctrl+= dispatches zoomIn', () => { fireKey('=', true); expect(storeSpy.dispatch).toHaveBeenCalledWith(zoomIn()); });
    it('Ctrl+- dispatches zoomOut', () => { fireKey('-', true); expect(storeSpy.dispatch).toHaveBeenCalledWith(zoomOut()); });
    it('Ctrl+0 dispatches setZoom to 1', () => { fireKey('0', true); expect(storeSpy.dispatch).toHaveBeenCalledWith(setZoom({ zoom: 1 })); });
    it('Ctrl+F dispatches openSearch', () => { fireKey('f', true); expect(storeSpy.dispatch).toHaveBeenCalledWith(openSearch()); });
    it('Ctrl+Z dispatches undo', () => { fireKey('z', true); expect(storeSpy.dispatch).toHaveBeenCalledWith(undo({ documentId: 'doc-123' })); });
    it('Ctrl+Y dispatches redo', () => { fireKey('y', true); expect(storeSpy.dispatch).toHaveBeenCalledWith(redo({ documentId: 'doc-123' })); });

    it('Ctrl+O calls openFileDialog', () => {
      spyOn(component, 'openFileDialog');
      fireKey('o', true);
      expect(component.openFileDialog).toHaveBeenCalled();
    });

    it('Ctrl+S calls saveCurrent', () => {
      spyOn(component, 'saveCurrent');
      fireKey('s', true);
      expect(component.saveCurrent).toHaveBeenCalled();
    });

    it('Ctrl+P calls onPrint', () => {
      spyOn(component, 'onPrint');
      fireKey('p', true);
      expect(component.onPrint).toHaveBeenCalled();
    });

    it('ArrowRight calls nextPage', () => {
      spyOn(component, 'nextPage');
      fireKey('ArrowRight');
      expect(component.nextPage).toHaveBeenCalled();
    });

    it('ArrowLeft calls prevPage', () => {
      spyOn(component, 'prevPage');
      fireKey('ArrowLeft');
      expect(component.prevPage).toHaveBeenCalled();
    });

    it('PageDown calls nextPage', () => {
      spyOn(component, 'nextPage');
      fireKey('PageDown');
      expect(component.nextPage).toHaveBeenCalled();
    });

    it('PageUp calls prevPage', () => {
      spyOn(component, 'prevPage');
      fireKey('PageUp');
      expect(component.prevPage).toHaveBeenCalled();
    });

    it('Space calls nextPage', () => {
      spyOn(component, 'nextPage');
      fireKey(' ');
      expect(component.nextPage).toHaveBeenCalled();
    });

    it('Home calls goToPage(1)', () => {
      spyOn(component, 'goToPage');
      fireKey('Home');
      expect(component.goToPage).toHaveBeenCalledWith(1);
    });

    it('F11 calls toggleFullscreen', () => {
      spyOn(component, 'toggleFullscreen');
      fireKey('F11');
      expect(component.toggleFullscreen).toHaveBeenCalled();
    });

    it('Escape hides context menu', () => {
      component.contextMenu.visible = true;
      fireKey('Escape');
      expect(component.contextMenu.visible).toBe(false);
    });

    it('Escape closes comments panel', () => {
      component.commentsPanelOpen = true;
      fireKey('Escape');
      expect(component.commentsPanelOpen).toBe(false);
    });

    it('Escape clears active tool as fallback', () => {
      fireKey('Escape');
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setActiveTool({ tool: null }));
    });
  });

  describe('mouse wheel zoom', () => {
    it('Ctrl+wheel up zooms in', () => {
      spyOn(component, 'getCurrentZoom').and.returnValue(1);
      const event = new WheelEvent('wheel', { deltaY: -100, ctrlKey: true });
      component.onMouseWheel(event);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setZoom({ zoom: 1.05 }));
    });

    it('Ctrl+wheel down zooms out', () => {
      spyOn(component, 'getCurrentZoom').and.returnValue(1);
      const event = new WheelEvent('wheel', { deltaY: 100, ctrlKey: true });
      component.onMouseWheel(event);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setZoom({ zoom: 0.95 }));
    });

    it('preserves event default when Ctrl held', () => {
      spyOn(component, 'getCurrentZoom').and.returnValue(1);
      const event = new WheelEvent('wheel', { deltaY: -100, ctrlKey: true });
      spyOn(event, 'preventDefault');
      component.onMouseWheel(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('does not zoom without Ctrl', () => {
      const event = new WheelEvent('wheel', { deltaY: -100 });
      component.onMouseWheel(event);
      expect(storeSpy.dispatch).not.toHaveBeenCalledWith(setZoom(jasmine.anything()));
    });

    it('Meta+wheel also zooms', () => {
      spyOn(component, 'getCurrentZoom').and.returnValue(1);
      const event = new WheelEvent('wheel', { deltaY: -100, metaKey: true });
      component.onMouseWheel(event);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setZoom({ zoom: 1.05 }));
    });

    it('clamps zoom at 0.1', () => {
      spyOn(component, 'getCurrentZoom').and.returnValue(0.08);
      const event = new WheelEvent('wheel', { deltaY: 100, ctrlKey: true });
      component.onMouseWheel(event);
      const call = storeSpy.dispatch.calls.first().args[0];
      expect(call.zoom).toBeGreaterThanOrEqual(0.1);
    });

    it('clamps zoom at 10', () => {
      spyOn(component, 'getCurrentZoom').and.returnValue(10);
      const event = new WheelEvent('wheel', { deltaY: -100, ctrlKey: true });
      component.onMouseWheel(event);
      const call = storeSpy.dispatch.calls.first().args[0];
      expect(call.zoom).toBeLessThanOrEqual(10);
    });
  });

  describe('file drop handling', () => {
    it('opens PDF when dropped', () => {
      const file = new File([''], 'report.pdf');
      const event = { preventDefault: () => {}, dataTransfer: { files: [file] } } as any;
      component.onFileDrop(event);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(openDocument({ filePath: 'report.pdf' }));
      expect(snackBarSpy.open).toHaveBeenCalled();
    });

    it('ignores non-PDF files', () => {
      const file = new File([''], 'image.png');
      const event = { preventDefault: () => {}, dataTransfer: { files: [file] } } as any;
      component.onFileDrop(event);
      expect(storeSpy.dispatch).not.toHaveBeenCalled();
    });

    it('handles null dataTransfer', () => {
      const event = { preventDefault: () => {}, dataTransfer: null } as any;
      component.onFileDrop(event);
      expect(storeSpy.dispatch).not.toHaveBeenCalled();
    });

    it('onDragOver sets flag', () => {
      component.onDragOver({ preventDefault: () => {} } as any);
      expect(component.isDraggingFile).toBe(true);
    });
  });

  describe('context menu', () => {
    it('shows context menu on viewer-main', () => {
      const div = document.createElement('div');
      div.className = 'viewer-main';
      const event = { target: div, clientX: 100, clientY: 200, preventDefault: () => {} } as any;
      component.onDocumentRightClick(event);
      expect(component.contextMenu.visible).toBe(true);
      expect(component.contextMenu.x).toBe(100);
      expect(component.contextMenu.y).toBe(200);
    });

    it('does not show menu outside viewer-main', () => {
      const div = document.createElement('div');
      div.className = 'other';
      const event = { target: div, clientX: 0, clientY: 0, preventDefault: () => {} } as any;
      component.onDocumentRightClick(event);
      expect(component.contextMenu.visible).toBe(false);
    });

    it('onDocumentClick hides context menu', () => {
      component.contextMenu.visible = true;
      component.onDocumentClick();
      expect(component.contextMenu.visible).toBe(false);
    });

    it('contextMenuAction("copy") executes copy', () => {
      spyOn(document, 'execCommand');
      component.contextMenuAction('copy');
      expect(document.execCommand).toHaveBeenCalledWith('copy');
      expect(component.contextMenu.visible).toBe(false);
    });

    it('contextMenuAction("highlight") dispatches setActiveTool', () => {
      component.contextMenuAction('highlight');
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setActiveTool({ tool: 'highlight' as any }));
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setActiveColor({ color: '#ffeb3b' }));
    });

    it('contextMenuAction("comment") opens comments panel', () => {
      component.contextMenuAction('comment');
      expect(component.commentsPanelOpen).toBe(true);
    });

    it('contextMenuAction("print") calls onPrint', () => {
      spyOn(component, 'onPrint');
      component.contextMenuAction('print');
      expect(component.onPrint).toHaveBeenCalled();
    });
  });

  describe('fullscreen', () => {
    it('requests fullscreen when not in fullscreen', () => {
      spyOn(document.documentElement, 'requestFullscreen').and.returnValue(Promise.resolve());
      Object.defineProperty(document, 'fullscreenElement', { value: null, writable: true, configurable: true });
      component.toggleFullscreen();
      expect(document.documentElement.requestFullscreen).toHaveBeenCalled();
    });

    it('exits fullscreen when already in fullscreen', () => {
      spyOn(document, 'exitFullscreen').and.returnValue(Promise.resolve());
      Object.defineProperty(document, 'fullscreenElement', { value: {} as Element, writable: true, configurable: true });
      component.toggleFullscreen();
      expect(document.exitFullscreen).toHaveBeenCalled();
    });
  });

  describe('scroll', () => {
    it('onScroll dispatches setScrollPosition', () => {
      const target = { scrollLeft: 50, scrollTop: 100, querySelectorAll: () => [], clientHeight: 800 } as any;
      component.onScroll({ target } as any);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setScrollPosition({ x: 50, y: 100 }));
    });
  });

  describe('annotation operations', () => {
    it('onAnnotationCreated calls createAnnotation', () => {
      viewerServiceSpy.createAnnotation.and.returnValue(of({}));
      component.onAnnotationCreated({ type: 'highlight', points: [{ x: 0, y: 0 }], color: '#ff0', opacity: 0.5, lineWidth: 2 });
      expect(viewerServiceSpy.createAnnotation).toHaveBeenCalled();
    });

    it('onDeleteAnnotation calls deleteAnnotation', () => {
      viewerServiceSpy.deleteAnnotation.and.returnValue(of(undefined));
      component.onDeleteAnnotation({ id: 'ann-1' });
      expect(viewerServiceSpy.deleteAnnotation).toHaveBeenCalledWith('ann-1');
    });

    it('onDeleteAnnotation skips without id', () => {
      component.onDeleteAnnotation({});
      expect(viewerServiceSpy.deleteAnnotation).not.toHaveBeenCalled();
    });

    it('onSelectAnnotation dispatches setCurrentPage', () => {
      component.onSelectAnnotation({ pageNumber: 5 });
      expect(storeSpy.dispatch).toHaveBeenCalledWith(setCurrentPage({ page: 5 }));
    });
  });

  describe('comment operations', () => {
    it('onCommentAdded calls createComment', () => {
      viewerServiceSpy.createComment.and.returnValue(of({}));
      component.onCommentAdded({ pageNumber: 2, content: 'Looks good' });
      expect(viewerServiceSpy.createComment).toHaveBeenCalledWith({
        documentId: 'doc-123', pageNumber: 2, author: 'User', content: 'Looks good'
      });
    });
  });

  describe('bookmark operations', () => {
    it('openAddBookmarkDialog calls createBookmark', () => {
      viewerServiceSpy.createBookmark.and.returnValue(of({}));
      component.openAddBookmarkDialog();
      expect(viewerServiceSpy.createBookmark).toHaveBeenCalled();
    });

    it('onDeleteBookmark calls deleteBookmark', () => {
      viewerServiceSpy.deleteBookmark.and.returnValue(of(undefined));
      component.onDeleteBookmark({ id: 'bm-1' });
      expect(viewerServiceSpy.deleteBookmark).toHaveBeenCalledWith('bm-1');
    });
  });

  describe('utility methods', () => {
    it('scrollToTop resets scrollTop', () => {
      const div = document.createElement('div');
      div.scrollTop = 500;
      component.viewerMain = { nativeElement: div } as any;
      component.scrollToTop();
      expect(div.scrollTop).toBe(0);
    });

    it('saveCurrent dispatches saveDocument', () => {
      component.saveCurrent();
      expect(storeSpy.dispatch).toHaveBeenCalledWith(saveDocument({ filePath: 'doc-123' }));
    });
  });
});
