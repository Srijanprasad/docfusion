import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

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

  register(shortcut: Shortcut): void {
    this.shortcuts.push(shortcut);
  }

  unregister(keys: string, context?: string): void {
    this.shortcuts = this.shortcuts.filter(
      s => s.keys !== keys || (context && s.context !== context)
    );
  }

  setContext(context: string): void {
    this.activeContext = context;
  }

  handleKeydown(event: KeyboardEvent): void {
    const matching = this.shortcuts.filter(s => {
      if (s.context && s.context !== this.activeContext) return false;
      return this.matchKeys(event, s.keys);
    });

    for (const shortcut of matching) {
      event.preventDefault();
      shortcut.handler();
    }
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
