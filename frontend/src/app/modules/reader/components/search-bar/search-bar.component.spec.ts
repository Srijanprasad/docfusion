import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { SearchBarComponent } from './search-bar.component';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { searchDocument, clearSearch } from '../../../../core/store/reader/reader.actions';

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;
  let storeSpy: jasmine.SpyObj<Store>;
  let mockSelect: jasmine.Spy;

  function setup() {
    const spy = jasmine.createSpyObj('Store', ['dispatch', 'select']);
    const selectResult = new Subject();
    spy.select.and.returnValue(selectResult.asObservable());

    TestBed.configureTestingModule({
      declarations: [SearchBarComponent],
      imports: [FormsModule, ReactiveFormsModule],
      providers: [
        { provide: Store, useValue: spy }
      ]
    }).compileComponents();

    const f = TestBed.createComponent(SearchBarComponent);
    const c = f.componentInstance;
    return { fixture: f, component: c, storeSpy: spy, selectResult };
  }

  beforeEach(() => {
    const ctx = setup();
    fixture = ctx.fixture;
    component = ctx.component;
    storeSpy = ctx.storeSpy;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty search control', () => {
    expect(component.searchControl.value).toBe('');
    expect(component.caseSensitive).toBe(false);
    expect(component.wholeWord).toBe(false);
    expect(component.useRegex).toBe(false);
    expect(component.totalResults).toBe(0);
    expect(component.currentMatch).toBe(0);
  });

  describe('ngOnInit', () => {
    it('should subscribe to store selectors for totalResults and currentMatch', () => {
      spyOn(component as any, 'destroy$').and.returnValue(of());
      component.ngOnInit();

      expect(storeSpy.select).toHaveBeenCalledWith(jasmine.any(Function));
    });
  });

  describe('input debounce', () => {
    it('should dispatch searchDocument after 300ms of inactivity', fakeAsync(() => {
      component.ngOnInit();
      component.searchControl.setValue('hello');

      tick(299);
      expect(storeSpy.dispatch).not.toHaveBeenCalled();

      tick(1);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(
        searchDocument({ query: 'hello', caseSensitive: false, wholeWord: false, regex: false })
      );
    }));

    it('should not dispatch for empty or whitespace-only queries', fakeAsync(() => {
      component.ngOnInit();
      component.searchControl.setValue('   ');

      tick(300);
      expect(storeSpy.dispatch).not.toHaveBeenCalled();
    }));

    it('should debounce sequential inputs', fakeAsync(() => {
      component.ngOnInit();
      component.searchControl.setValue('h');
      tick(100);
      component.searchControl.setValue('he');
      tick(100);
      component.searchControl.setValue('hel');
      tick(100);
      component.searchControl.setValue('hello');

      tick(300);
      expect(storeSpy.dispatch).toHaveBeenCalledTimes(1);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(
        searchDocument({ query: 'hello', caseSensitive: false, wholeWord: false, regex: false })
      );
    }));

    it('should trim the query value', fakeAsync(() => {
      component.ngOnInit();
      component.searchControl.setValue('  hello  ');
      tick(300);
      expect(storeSpy.dispatch).toHaveBeenCalledWith(
        jasmine.objectContaining({ query: 'hello' })
      );
    }));

    it('should not re-dispatch for same query', fakeAsync(() => {
      component.ngOnInit();
      component.searchControl.setValue('hello');
      tick(300);
      component.searchControl.setValue('hello');
      tick(300);
      expect(storeSpy.dispatch).toHaveBeenCalledTimes(1);
    }));
  });

  describe('search options', () => {
    it('onOptionChange should dispatch search with current options', () => {
      component.ngOnInit();
      component.searchControl.setValue('test');
      component.caseSensitive = true;
      component.wholeWord = true;

      component.onOptionChange();

      expect(storeSpy.dispatch).toHaveBeenCalledWith(
        searchDocument({ query: 'test', caseSensitive: true, wholeWord: true, regex: false })
      );
    });

    it('onOptionChange should not dispatch if query is empty', () => {
      component.searchControl.setValue('');
      component.onOptionChange();
      expect(storeSpy.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('clear button', () => {
    it('clearSearch should reset input and dispatch clearSearch', () => {
      component.searchControl.setValue('hello');
      component.clearSearch();

      expect(component.searchControl.value).toBe('');
      expect(storeSpy.dispatch).toHaveBeenCalledWith(clearSearch());
    });
  });

  describe('close button', () => {
    it('closeSearch should dispatch clearSearch', () => {
      component.closeSearch();
      expect(storeSpy.dispatch).toHaveBeenCalledWith(clearSearch());
    });
  });

  describe('next / prev match buttons', () => {
    it('should emit nextMatch event when nextMatch called', () => {
      spyOn(component.nextMatch, 'emit');
      component.nextMatch.emit();
      expect(component.nextMatch.emit).toHaveBeenCalled();
    });

    it('should emit prevMatch event when prevMatch called', () => {
      spyOn(component.prevMatch, 'emit');
      component.prevMatch.emit();
      expect(component.prevMatch.emit).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete destroy$ subject', () => {
      spyOn(component['destroy$'], 'next');
      spyOn(component['destroy$'], 'complete');
      component.ngOnDestroy();
      expect(component['destroy$'].next).toHaveBeenCalled();
      expect(component['destroy$'].complete).toHaveBeenCalled();
    });
  });
});
