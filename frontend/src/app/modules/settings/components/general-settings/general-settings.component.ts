import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { DEFAULT_SETTINGS } from '../../../../core/models/settings.model';
import { SettingsService } from '../../../../core/services/settings.service';
import { debounceTime } from 'rxjs/operators';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  selector: 'df-general-settings',
  template: `
    <div class="settings-section">
      <h3>General Preferences</h3>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Language</mat-label>
        <mat-select formControlName="language">
          <mat-option value="en">English</mat-option>
          <mat-option value="es">Español</mat-option>
          <mat-option value="fr">Français</mat-option>
          <mat-option value="de">Deutsch</mat-option>
          <mat-option value="ja">日本語</mat-option>
          <mat-option value="zh">中文</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Date Format</mat-label>
        <mat-select formControlName="dateFormat">
          <mat-option value="yyyy-MM-dd">2024-01-15</mat-option>
          <mat-option value="dd/MM/yyyy">15/01/2024</mat-option>
          <mat-option value="MM/dd/yyyy">01/15/2024</mat-option>
          <mat-option value="dd.MM.yyyy">15.01.2024</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Time Format</mat-label>
        <mat-select formControlName="timeFormat">
          <mat-option value="HH:mm:ss">14:30:00 (24h)</mat-option>
          <mat-option value="hh:mm:ss a">02:30:00 PM (12h)</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Week Starts On</mat-label>
        <mat-select formControlName="weekStartDay">
          <mat-option [value]="0">Sunday</mat-option>
          <mat-option [value]="1">Monday</mat-option>
          <mat-option [value]="6">Saturday</mat-option>
        </mat-select>
      </mat-form-field>

      <div class="settings-actions">
        <button mat-stroked-button color="primary" (click)="resetSettings()">
          Reset to Defaults
        </button>
      </div>
    </div>
  `
})
export class GeneralSettingsComponent {
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsService
  ) {
    this.form = this.fb.group({
      language: [this.settingsService.get('language')],
      dateFormat: [this.settingsService.get('dateFormat')],
      timeFormat: [this.settingsService.get('timeFormat')],
      weekStartDay: [this.settingsService.get('weekStartDay')]
    });

    this.form.valueChanges.pipe(debounceTime(300)).subscribe((values) => {
      this.settingsService.update(values);
    });
  }

  resetSettings(): void {
    this.settingsService.reset();
    this.form.patchValue({
      language: DEFAULT_SETTINGS.language,
      dateFormat: DEFAULT_SETTINGS.dateFormat,
      timeFormat: DEFAULT_SETTINGS.timeFormat,
      weekStartDay: DEFAULT_SETTINGS.weekStartDay
    });
  }
}
