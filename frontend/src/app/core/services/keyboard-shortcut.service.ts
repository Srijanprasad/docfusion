import { Injectable, Injector } from '@angular/core';
import { Store } from '@ngrx/store';
import { undo, redo, setSidebarTab, setFullscreen } from '../store/reader/reader.actions';

interface Shortcut {
  keys: string;
  description: string;
  handler: () => void;
  context?: string;
}

@Injectable({ providedIn: 'root' })
export class KeyboardShortcutService {
  private shortcuts: Shortcut[] = [];
  private activeContext = 'global';
  private initialized = false;

  constructor(private injector: Injector) {}

  private ensureInitialized(): void {
    if (this.initialized) return;
    this.initialized = true;

    document.addEventListener('keydown', (event: KeyboardEvent) => {
      if (this.isInputFocused()) return;

      const matching = this.shortcuts.filter(s => {
        if (s.context && s.context !== this.activeContext) return false;
        return this.matchKeys(event, s.keys);
      });

      for (const shortcut of matching) {
        event.preventDefault();
        shortcut.handler();
      }
    });

    const store = this.injector.get(Store);

    this.register({
      keys: 'ctrl+z',
      description: 'Undo',
      handler: () => store.dispatch(undo({ documentId: '' })),
      context: 'viewer'
    });

    this.register({
      keys: 'ctrl+y',
      description: 'Redo',
      handler: () => store.dispatch(redo({ documentId: '' })),
      context: 'viewer'
    });

    this.register({
      keys: 'ctrl+b',
      description: 'Toggle bookmarks sidebar tab',
      handler: () => store.dispatch(setSidebarTab({ tab: 'bookmarks' })),
      context: 'viewer'
    });

    this.register({
      keys: 'ctrl+h',
      description: 'Toggle highlights sidebar tab',
      handler: () => store.dispatch(setSidebarTab({ tab: 'annotations' })),
      context: 'viewer'
    });

    this.register({
      keys: 'f11',
      description: 'Toggle fullscreen',
      handler: () => {
        const el = document.documentElement;
        if (!document.fullscreenElement) {
          el.requestFullscreen().then(() =>
            store.dispatch(setFullscreen({ fullscreen: true }))
          );
        } else {
          document.exitFullscreen().then(() =>
            store.dispatch(setFullscreen({ fullscreen: false }))
          );
        }
      },
      context: 'viewer'
    });
  }

  register(shortcut: Shortcut): void {
    this.ensureInitialized();
    this.shortcuts.push(shortcut);
  }

  unregister(keys: string, context?: string): void {
    this.shortcuts = this.shortcuts.filter(
      s => s.keys !== keys || (context && s.context !== context)
    );
  }

  setContext(context: string): void {
    this.ensureInitialized();
    this.activeContext = context;
  }

  private isInputFocused(): boolean {
    const active = document.activeElement;
    if (!active) return false;
    return active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' ||
      active.getAttribute('contenteditable') === 'true';
  }

  private matchKeys(event: KeyboardEvent, keys: string): boolean {
    const parts = keys.toLowerCase().split('+');
    const hasCtrl = parts.includes('ctrl');
    const hasShift = parts.includes('shift');
    const hasAlt = parts.includes('alt');
    const hasMeta = parts.includes('meta') || parts.includes('cmd');
    const key = parts[parts.length - 1];

    if (hasCtrl !== event.ctrlKey) return false;
    if (hasShift !== event.shiftKey) return false;
    if (hasAlt !== event.altKey) return false;
    if (hasMeta !== event.metaKey) return false;

    return event.key.toLowerCase() === key;
  }
}
