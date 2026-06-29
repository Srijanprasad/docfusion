import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { DEFAULT_SETTINGS } from '../../../../core/models/settings.model';
import { SettingsService } from '../../../../core/services/settings.service';
import { debounceTime } from 'rxjs/operators';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonToggleModule,
    MatIconModule,
    MatSlideToggleModule,
    MatSliderModule,
    MatFormFieldModule,
    MatInputModule
  ],
  selector: 'df-reader-settings',
  template: `
    <div class="settings-section">
      <h3>Reader Defaults</h3>

      <div class="setting-row">
        <label>Default Reading Mode</label>
        <mat-button-toggle-group
          [formControl]="readingModeControl"
          aria-label="Reading mode">
          <mat-button-toggle value="scroll">
            <mat-icon>unfold_more</mat-icon>
            Scroll
          </mat-button-toggle>
          <mat-button-toggle value="single">
            <mat-icon>filter_1</mat-icon>
            Single
          </mat-button-toggle>
          <mat-button-toggle value="continuous">
            <mat-icon>view_column</mat-icon>
            Continuous
          </mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <div class="setting-row">
        <label>Default Zoom: {{ form.get('defaultZoom')?.value | percent:'1.0-0' }}</label>
        <mat-slider min="0.5" max="3.0" step="0.1" class="full-width">
          <input matSliderThumb formControlName="defaultZoom">
        </mat-slider>
      </div>

      <mat-slide-toggle formControlName="sidebarDefaultOpen">
        Sidebar open by default
      </mat-slide-toggle>

      <mat-slide-toggle formControlName="enableSmartResume">
        Smart Reading Resume
      </mat-slide-toggle>

      <h3 style="margin-top: 2rem">Thumbnails</h3>

      <div class="setting-row">
        <label>Thumbnail Quality: {{ form.get('thumbnailQuality')?.value }}</label>
        <mat-slider min="10" max="100" step="5" class="full-width">
          <input matSliderThumb formControlName="thumbnailQuality">
        </mat-slider>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Max Recent Files</mat-label>
        <input matInput type="number" formControlName="maxRecentFiles" min="5" max="100">
      </mat-form-field>
    </div>
  `
})
export class ReaderSettingsComponent {
  form: FormGroup;
  readingModeControl = new FormControl<string>(this.settingsService.get('defaultReadingMode'));

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsService
  ) {
    this.form = this.fb.group({
      defaultZoom: [this.settingsService.get('defaultZoom')],
      sidebarDefaultOpen: [this.settingsService.get('sidebarDefaultOpen')],
      enableSmartResume: [this.settingsService.get('enableSmartResume')],
      thumbnailQuality: [this.settingsService.get('thumbnailQuality')],
      maxRecentFiles: [this.settingsService.get('maxRecentFiles')]
    });

    this.form.valueChanges.pipe(debounceTime(300)).subscribe((values) => {
      this.settingsService.update(values);
    });

    this.readingModeControl.valueChanges.subscribe((mode) => {
      if (mode) this.settingsService.update({ defaultReadingMode: mode as 'scroll' | 'single' | 'continuous' });
    });
  }
}
