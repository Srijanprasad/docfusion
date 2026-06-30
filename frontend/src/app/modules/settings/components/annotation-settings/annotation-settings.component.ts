import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSliderModule } from '@angular/material/slider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { SettingsService } from '../../../../core/services/settings.service';
import { debounceTime } from 'rxjs/operators';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSliderModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  selector: 'df-annotation-settings',
  template: `
    <div class="settings-section">
      <h3>Annotation Defaults</h3>

      <div class="setting-row">
        <label>
          Default Highlight Color
          <div class="color-picker-row">
            <input
              type="color"
              [formControl]="highlightColorControl"
              class="color-input">
            <span class="color-value">{{ highlightColorControl.value }}</span>
          </div>
        </label>
      </div>

      <div class="setting-row">
        <label>
          Default Annotation Color
          <div class="color-picker-row">
            <input
              type="color"
              [formControl]="annotationColorControl"
              class="color-input">
            <span class="color-value">{{ annotationColorControl.value }}</span>
          </div>
        </label>
      </div>

      <div class="setting-row">
        <label>
          Default Opacity: {{ form.get('defaultOpacity')?.value | percent }}
          <mat-slider min="0.1" max="1.0" step="0.05" class="full-width">
            <input matSliderThumb formControlName="defaultOpacity">
          </mat-slider>
        </label>
      </div>

      <div class="setting-row">
        <label>
          Default Line Width: {{ form.get('defaultLineWidth')?.value }}px
          <mat-slider min="0.5" max="10" step="0.5" class="full-width">
            <input matSliderThumb formControlName="defaultLineWidth">
          </mat-slider>
        </label>
      </div>

      <h3 style="margin-top: 2rem">OCR</h3>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>OCR Language</mat-label>
        <input matInput formControlName="ocrLanguage" placeholder="eng">
        <mat-hint>Language code (e.g., eng, fra, deu, spa)</mat-hint>
      </mat-form-field>

      <h3 style="margin-top: 2rem">Converter</h3>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Converter Quality</mat-label>
        <mat-select formControlName="converterQuality">
          <mat-option value="draft">Draft (Fast, smaller)</mat-option>
          <mat-option value="standard">Standard (Balanced)</mat-option>
          <mat-option value="high">High Quality (Slow, larger)</mat-option>
        </mat-select>
      </mat-form-field>
    </div>
  `
})
export class AnnotationSettingsComponent {
  form: FormGroup;
  highlightColorControl = new FormControl<string>(this.settingsService.get('defaultHighlightColor'));
  annotationColorControl = new FormControl<string>(this.settingsService.get('defaultAnnotationColor'));

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsService
  ) {
    this.form = this.fb.group({
      defaultOpacity: [this.settingsService.get('defaultOpacity')],
      defaultLineWidth: [this.settingsService.get('defaultLineWidth')],
      ocrLanguage: [this.settingsService.get('ocrLanguage')],
      converterQuality: [this.settingsService.get('converterQuality')]
    });

    this.form.valueChanges.pipe(debounceTime(300)).subscribe((values) => {
      this.settingsService.update(values);
    });

    this.highlightColorControl.valueChanges.subscribe((color) => {
      if (color) this.settingsService.update({ defaultHighlightColor: color as string });
    });

    this.annotationColorControl.valueChanges.subscribe((color) => {
      if (color) this.settingsService.update({ defaultAnnotationColor: color as string });
    });
  }
}
