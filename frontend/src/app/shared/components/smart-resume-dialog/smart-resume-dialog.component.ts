import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SmartResumeData } from '../../../core/models/reading.model';

export interface SmartResumeDialogData {
  resumeData: SmartResumeData;
}

@Component({
  selector: 'df-smart-resume-dialog',
  standalone: false,
  template: `
    <div class="resume-dialog">
      <div class="resume-header">
        <div class="resume-icon">
          <mat-icon class="resume-icon-main">play_circle</mat-icon>
        </div>
        <h2 class="resume-title">Continue Reading</h2>
      </div>

      <div class="resume-info">
        <div class="resume-document-name">{{ data.resumeData.document.name }}</div>

        <div class="resume-stats">
          <div class="resume-stat">
            <span class="stat-label">Resume from Page</span>
            <span class="stat-value">{{ data.resumeData.history.lastPage }}</span>
          </div>
          <div class="resume-stat">
            <span class="stat-label">Progress</span>
            <span class="stat-value">{{ data.resumeData.progress }}%</span>
          </div>
          <div class="resume-stat">
            <span class="stat-label">Last Opened</span>
            <span class="stat-value">{{ data.resumeData.timeSinceLastRead }}</span>
          </div>
          <div class="resume-stat">
            <span class="stat-label">Reading Time</span>
            <span class="stat-value">{{ formatReadingTime(data.resumeData.history.totalReadingTime) }}</span>
          </div>
        </div>

        <mat-progress-bar mode="determinate" [value]="data.resumeData.progress" class="resume-progress"></mat-progress-bar>
      </div>

      <div class="resume-actions">
        <button mat-raised-button color="primary" class="resume-btn" (click)="resume()">
          <mat-icon>play_arrow</mat-icon> Continue
        </button>
        <button mat-stroked-button class="resume-btn" (click)="resumeFromPage()">
          <mat-icon>arrow_forward</mat-icon> Resume from Page {{ data.resumeData.history.lastPage }}
        </button>
        <button mat-stroked-button class="resume-btn" (click)="startOver()">
          <mat-icon>replay</mat-icon> Start Over
        </button>
      </div>

      <div class="resume-preferences">
        <mat-checkbox [(ngModel)]="rememberChoice">Remember my choice</mat-checkbox>
        <mat-checkbox [(ngModel)]="neverAskAgain">Never ask again</mat-checkbox>
      </div>
    </div>
  `,
  styles: [`
    .resume-dialog { min-width: 480px; max-width: 520px; padding: 24px; }
    .resume-header { text-align: center; margin-bottom: 24px; }
    .resume-icon-main { font-size: 56px; width: 56px; height: 56px; color: var(--primary-color); }
    .resume-title { font-size: 22px; font-weight: 700; margin: 8px 0 0; }
    .resume-info { margin-bottom: 24px; }
    .resume-document-name { font-size: 16px; font-weight: 600; margin-bottom: 16px; text-align: center; }
    .resume-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
    .resume-stat { text-align: center; padding: 12px; background: var(--surface-ground); border-radius: var(--border-radius-md); }
    .stat-label { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-color-secondary); margin-bottom: 4px; }
    .stat-value { display: block; font-size: 18px; font-weight: 700; color: var(--text-color); }
    .resume-progress { margin-bottom: 16px; }
    .resume-actions { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
    .resume-btn { display: flex; align-items: center; gap: 8px; padding: 8px 16px; }
    .resume-preferences { display: flex; flex-direction: column; gap: 8px; padding-top: 16px; border-top: 1px solid var(--surface-border); }
  `]
})
export class SmartResumeDialogComponent implements OnInit {
  rememberChoice = false;
  neverAskAgain = false;

  constructor(
    public dialogRef: MatDialogRef<SmartResumeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SmartResumeDialogData
  ) {}

  ngOnInit(): void {}

  resume(): void {
    this.dialogRef.close({ action: 'continue', rememberChoice: this.rememberChoice, neverAskAgain: this.neverAskAgain });
  }

  resumeFromPage(): void {
    this.dialogRef.close({ action: 'resume', page: this.data.resumeData.history.lastPage, rememberChoice: this.rememberChoice, neverAskAgain: this.neverAskAgain });
  }

  startOver(): void {
    this.dialogRef.close({ action: 'start-over', rememberChoice: this.rememberChoice, neverAskAgain: this.neverAskAgain });
  }

  formatReadingTime(seconds: number): string {
    if (!seconds || seconds === 0) return '0 min';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
}
