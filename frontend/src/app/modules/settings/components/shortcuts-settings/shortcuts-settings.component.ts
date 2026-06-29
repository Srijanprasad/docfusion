import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { SettingsService } from '../../../../core/services/settings.service';

interface ShortcutEntry {
  action: string;
  label: string;
  defaultKey: string;
  category: string;
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSlideToggleModule,
    MatExpansionModule
  ],
  selector: 'df-shortcuts-settings',
  template: `
    <div class="settings-section">
      <h3>Keyboard Shortcuts</h3>
      <p class="text-secondary">Configure keyboard shortcuts for common actions.</p>

      <mat-slide-toggle [formControl]="enabledControl">
        Enable Keyboard Shortcuts
      </mat-slide-toggle>

      <mat-accordion class="shortcuts-accordion" multi>
        <mat-expansion-panel expanded>
          <mat-expansion-panel-header>
            <mat-panel-title>Navigation</mat-panel-title>
          </mat-expansion-panel-header>
          <div class="shortcut-row" *ngFor="let s of navigationShortcuts">
            <span class="shortcut-label">{{ s.label }}</span>
            <kbd>{{ s.defaultKey }}</kbd>
          </div>
        </mat-expansion-panel>

        <mat-expansion-panel expanded>
          <mat-expansion-panel-header>
            <mat-panel-title>Document Reader</mat-panel-title>
          </mat-expansion-panel-header>
          <div class="shortcut-row" *ngFor="let s of readerShortcuts">
            <span class="shortcut-label">{{ s.label }}</span>
            <kbd>{{ s.defaultKey }}</kbd>
          </div>
        </mat-expansion-panel>

        <mat-expansion-panel expanded>
          <mat-expansion-panel-header>
            <mat-panel-title>Annotations</mat-panel-title>
          </mat-expansion-panel-header>
          <div class="shortcut-row" *ngFor="let s of annotationShortcuts">
            <span class="shortcut-label">{{ s.label }}</span>
            <kbd>{{ s.defaultKey }}</kbd>
          </div>
        </mat-expansion-panel>

        <mat-expansion-panel expanded>
          <mat-expansion-panel-header>
            <mat-panel-title>General</mat-panel-title>
          </mat-expansion-panel-header>
          <div class="shortcut-row" *ngFor="let s of generalShortcuts">
            <span class="shortcut-label">{{ s.label }}</span>
            <kbd>{{ s.defaultKey }}</kbd>
          </div>
        </mat-expansion-panel>
      </mat-accordion>
    </div>
  `
})
export class ShortcutsSettingsComponent {
  enabledControl = new FormControl<boolean>(this.settingsService.get('enableKeyboardShortcuts'));

  navigationShortcuts: ShortcutEntry[] = [
    { action: 'nav.dashboard', label: 'Go to Dashboard', defaultKey: 'G + D', category: 'Navigation' },
    { action: 'nav.documents', label: 'Go to Documents', defaultKey: 'G + O', category: 'Navigation' },
    { action: 'nav.search', label: 'Go to Search', defaultKey: 'G + S', category: 'Navigation' },
    { action: 'nav.settings', label: 'Go to Settings', defaultKey: 'G + ,', category: 'Navigation' }
  ];

  readerShortcuts: ShortcutEntry[] = [
    { action: 'reader.zoomIn', label: 'Zoom In', defaultKey: 'Ctrl + +', category: 'Reader' },
    { action: 'reader.zoomOut', label: 'Zoom Out', defaultKey: 'Ctrl + -', category: 'Reader' },
    { action: 'reader.zoomReset', label: 'Reset Zoom', defaultKey: 'Ctrl + 0', category: 'Reader' },
    { action: 'reader.search', label: 'Search in Document', defaultKey: 'Ctrl + F', category: 'Reader' },
    { action: 'reader.fullscreen', label: 'Toggle Fullscreen', defaultKey: 'F11', category: 'Reader' },
    { action: 'reader.nextPage', label: 'Next Page', defaultKey: 'Right / Down', category: 'Reader' },
    { action: 'reader.prevPage', label: 'Previous Page', defaultKey: 'Left / Up', category: 'Reader' },
    { action: 'reader.goToPage', label: 'Go to Page', defaultKey: 'Ctrl + G', category: 'Reader' },
    { action: 'reader.sidebar', label: 'Toggle Sidebar', defaultKey: 'Ctrl + B', category: 'Reader' }
  ];

  annotationShortcuts: ShortcutEntry[] = [
    { action: 'ann.highlight', label: 'Highlight Tool', defaultKey: 'H', category: 'Annotations' },
    { action: 'ann.underline', label: 'Underline Tool', defaultKey: 'U', category: 'Annotations' },
    { action: 'ann.strikethrough', label: 'Strikethrough Tool', defaultKey: 'Shift + S', category: 'Annotations' },
    { action: 'ann.note', label: 'Add Note', defaultKey: 'N', category: 'Annotations' },
    { action: 'ann.freehand', label: 'Freehand Drawing', defaultKey: 'D', category: 'Annotations' },
    { action: 'ann.erase', label: 'Eraser', defaultKey: 'E', category: 'Annotations' },
    { action: 'ann.undo', label: 'Undo', defaultKey: 'Ctrl + Z', category: 'Annotations' },
    { action: 'ann.redo', label: 'Redo', defaultKey: 'Ctrl + Y', category: 'Annotations' },
    { action: 'ann.save', label: 'Save Annotations', defaultKey: 'Ctrl + S', category: 'Annotations' }
  ];

  generalShortcuts: ShortcutEntry[] = [
    { action: 'general.themeToggle', label: 'Toggle Dark/Light Theme', defaultKey: 'Ctrl + Shift + T', category: 'General' },
    { action: 'general.commandPalette', label: 'Command Palette', defaultKey: 'Ctrl + P', category: 'General' },
    { action: 'general.notifications', label: 'Show Notifications', defaultKey: 'Ctrl + Shift + N', category: 'General' }
  ];

  constructor(
    private settingsService: SettingsService
  ) {
    this.enabledControl.valueChanges.subscribe((enabled) => {
      this.settingsService.update({ enableKeyboardShortcuts: !!enabled });
    });
  }
}
