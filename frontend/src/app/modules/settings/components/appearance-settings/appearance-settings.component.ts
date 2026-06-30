import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSliderModule } from '@angular/material/slider';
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
    MatSelectModule,
    MatFormFieldModule,
    MatSliderModule
  ],
  selector: 'df-appearance-settings',
  template: `
    <div class="settings-section">
      <h3>Appearance</h3>

      <div class="setting-row">
        <span class="setting-label">Theme</span>
        <mat-button-toggle-group
          [formControl]="themeControl"
          aria-label="Theme selection">
          <mat-button-toggle value="light">
            <mat-icon>light_mode</mat-icon>
            Light
          </mat-button-toggle>
          <mat-button-toggle value="dark">
            <mat-icon>dark_mode</mat-icon>
            Dark
          </mat-button-toggle>
          <mat-button-toggle value="system">
            <mat-icon>settings_brightness</mat-icon>
            System
          </mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Font Family</mat-label>
        <mat-select formControlName="fontFamily">
          <mat-option value="Inter">Inter</mat-option>
          <mat-option value="Roboto">Roboto</mat-option>
          <mat-option value="Open Sans">Open Sans</mat-option>
          <mat-option value="Lato">Lato</mat-option>
          <mat-option value="Merriweather">Merriweather (Serif)</mat-option>
          <mat-option value="Source Code Pro">Source Code Pro (Mono)</mat-option>
        </mat-select>
      </mat-form-field>

      <div class="setting-row">
        <label>
          Font Size: {{ form.get('fontSize')?.value }}px
          <mat-slider min="10" max="24" step="1" class="full-width">
            <input matSliderThumb formControlName="fontSize">
          </mat-slider>
        </label>
      </div>

      <div class="setting-row">
        <label>
          Line Height: {{ form.get('lineHeight')?.value }}
          <mat-slider min="1.0" max="2.5" step="0.1" class="full-width">
            <input matSliderThumb formControlName="lineHeight">
          </mat-slider>
        </label>
      </div>
    </div>
  `
})
export class AppearanceSettingsComponent {
  form: FormGroup;
  themeControl = new FormControl<string>(this.settingsService.get('theme'));

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsService
  ) {
    this.form = this.fb.group({
      fontFamily: [this.settingsService.get('fontFamily')],
      fontSize: [this.settingsService.get('fontSize')],
      lineHeight: [this.settingsService.get('lineHeight')]
    });

    this.form.valueChanges.pipe(debounceTime(300)).subscribe((values) => {
      this.settingsService.update(values);
    });

    this.themeControl.valueChanges.subscribe((theme) => {
      if (theme) this.settingsService.update({ theme: theme as 'light' | 'dark' | 'system' });
    });
  }

  resetSettings(): void {
    this.themeControl.setValue(DEFAULT_SETTINGS.theme, { emitEvent: false });
    this.form.patchValue({
      fontFamily: DEFAULT_SETTINGS.fontFamily,
      fontSize: DEFAULT_SETTINGS.fontSize,
      lineHeight: DEFAULT_SETTINGS.lineHeight
    });
  }
}
