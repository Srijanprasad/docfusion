import { Component, ChangeDetectionStrategy } from '@angular/core';

interface PageEntry {
  number: number;
  thumbnail: string;
  rotation: number;
  selected: boolean;
}

@Component({
  selector: 'df-page-organizer',
  standalone: false,
  template: `
    <div class="organizer">
      <div class="toolbar">
        <span class="title">Page Organizer</span>
        <span class="page-count">{{ pages.length }} pages</span>

        <span class="spacer"></span>

        <button mat-icon-button (click)="rotateSelected(90)" matTooltip="Rotate clockwise"
          [disabled]="selectedCount === 0">
          <mat-icon>rotate_right</mat-icon>
        </button>
        <button mat-icon-button (click)="rotateSelected(-90)" matTooltip="Rotate counter-clockwise"
          [disabled]="selectedCount === 0">
          <mat-icon>rotate_left</mat-icon>
        </button>

        <button mat-icon-button (click)="deleteSelected()" color="warn" matTooltip="Delete pages"
          [disabled]="selectedCount === 0">
          <mat-icon>delete</mat-icon>
        </button>
      </div>

      <div class="page-grid">
        <div *ngFor="let page of pages; let i = index" class="page-card"
          [class.selected]="page.selected"
          [style.transform]="'rotate(' + page.rotation + 'deg)'"
          (click)="toggleSelect(i)"
          (keydown.enter)="toggleSelect(i)"
          (keydown.space)="toggleSelect(i); $event.preventDefault()"
          tabindex="0"
          role="checkbox"
          [attr.aria-checked]="page.selected">

          <div class="thumbnail">
            <div class="page-placeholder">
              <span>{{ page.number }}</span>
            </div>
          </div>

          <div class="page-footer">
            <mat-checkbox [checked]="page.selected" (click)="$event.stopPropagation(); toggleSelect(i)">
              Page {{ page.number }}
            </mat-checkbox>
          </div>
        </div>
      </div>

      <div class="move-controls" *ngIf="selectedCount > 0">
        <button mat-stroked-button (click)="moveSelected(-1)" [disabled]="isAtStart()">
          <mat-icon>keyboard_arrow_up</mat-icon>
          Move Up
        </button>
        <button mat-stroked-button (click)="moveSelected(1)" [disabled]="isAtEnd()">
          <mat-icon>keyboard_arrow_down</mat-icon>
          Move Down
        </button>
      </div>
    </div>
  `,
  styles: [`
    .organizer {
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
      padding: 12px 16px;
      background: var(--surface, #fff);
      border-radius: 8px;
      border: 1px solid var(--border-color, #e0e0e0);
    }
    .title {
      font-size: 18px;
      font-weight: 500;
    }
    .page-count {
      font-size: 13px;
      color: var(--text-secondary, #666);
    }
    .spacer {
      flex: 1;
    }
    .page-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }
    .page-card {
      border: 2px solid var(--border-color, #e0e0e0);
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s;
      background: var(--surface, #fff);
      user-select: none;
    }
    .page-card:hover {
      border-color: var(--primary-light, #90caf9);
    }
    .page-card.selected {
      border-color: var(--primary, #1976d2);
      background: rgba(25, 118, 210, 0.04);
    }
    .thumbnail {
      aspect-ratio: 0.707;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .page-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      font-size: 24px;
      color: var(--text-secondary, #999);
    }
    .page-footer {
      padding: 8px;
      border-top: 1px solid var(--border-color, #e0e0e0);
    }
    .move-controls {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PageOrganizerComponent {
  pages: PageEntry[] = Array.from({ length: 10 }, (_, i) => ({
    number: i + 1,
    thumbnail: '',
    rotation: 0,
    selected: false
  }));

  get selectedCount(): number {
    return this.pages.filter(p => p.selected).length;
  }

  toggleSelect(index: number): void {
    this.pages = this.pages.map((p, i) =>
      i === index ? { ...p, selected: !p.selected } : p
    );
  }

  rotateSelected(degrees: number): void {
    this.pages = this.pages.map(p =>
      p.selected ? { ...p, rotation: (p.rotation + degrees + 360) % 360 } : p
    );
  }

  deleteSelected(): void {
    this.pages = this.pages.filter(p => !p.selected).map((p, i) => ({
      ...p, number: i + 1, selected: false
    }));
  }

  moveSelected(direction: number): void {
    const indices = this.pages.map((p, i) => p.selected ? i : -1).filter(i => i >= 0);
    const sorted = direction < 0 ? indices : indices.reverse();

    const pages = [...this.pages];
    for (const idx of sorted) {
      const target = idx + direction;
      if (target < 0 || target >= pages.length) continue;
      if (pages[target].selected) continue;
      [pages[idx], pages[target]] = [pages[target], pages[idx]];
    }
    this.pages = pages.map((p, i) => ({ ...p, number: i + 1 }));
  }

  isAtStart(): boolean {
    const firstSelected = this.pages.findIndex(p => p.selected);
    return firstSelected <= 0;
  }

  isAtEnd(): boolean {
    const lastSelected = this.pages.map((p, i) => p.selected ? i : -1)
      .filter(i => i >= 0).pop() ?? -1;
    return lastSelected >= this.pages.length - 1 || lastSelected < 0;
  }
}
