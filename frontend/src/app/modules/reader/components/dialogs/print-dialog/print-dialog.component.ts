import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup, Validators } from '@angular/forms';

export interface PrintRange {
  type: 'all' | 'current' | 'range' | 'odd' | 'even';
  startPage?: number;
  endPage?: number;
}

export interface PrintLayout {
  orientation: 'portrait' | 'landscape';
  pageSize: string;
  scale: 'fit' | 'actual' | 'custom';
  customScale?: number;
  margins: 'default' | 'none' | 'custom';
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
}

export interface PrintOptions {
  printer?: string;
  range: PrintRange;
  copies: number;
  collate: boolean;
  layout: PrintLayout;
}

export interface PrintDialogData {
  currentPage: number;
  totalPages: number;
  printers?: string[];
  previewThumbnail?: string;
}

const PAGE_SIZES = [
  { label: 'A4', value: 'A4' },
  { label: 'A3', value: 'A3' },
  { label: 'A5', value: 'A5' },
  { label: 'Letter', value: 'Letter' },
  { label: 'Legal', value: 'Legal' },
  { label: 'Tabloid', value: 'Tabloid' },
  { label: 'Executive', value: 'Executive' },
  { label: 'B4', value: 'B4' },
  { label: 'B5', value: 'B5' }
];

@Component({
  selector: 'df-print-dialog',
  standalone: false,
  template: `
    <div class="print-dialog">
      <h2 mat-dialog-title>Print Document</h2>

      <mat-dialog-content>
        <div class="print-layout">
          <div class="print-options">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Printer</mat-label>
              <mat-select formControlName="printer">
                <mat-option *ngFor="let p of data.printers || []" [value]="p">{{ p }}</mat-option>
                <mat-option [value]="'Save as PDF'">Save as PDF</mat-option>
              </mat-select>
            </mat-form-field>

            <div class="section">
              <label class="section-label">Page Range</label>
              <mat-radio-group formControlName="rangeType" class="range-options">
                <mat-radio-button value="all">All ({{ data.totalPages }} pages)</mat-radio-button>
                <mat-radio-button value="current">Current page ({{ data.currentPage }})</mat-radio-button>
                <mat-radio-button value="range">
                  <span class="range-inputs">
                    Range:
                    <mat-form-field appearance="outline" subscriptSizing="dynamic" class="range-field">
                      <input matInput type="number" formControlName="rangeStart"
                        min="1" [max]="data.totalPages" placeholder="From">
                    </mat-form-field>
                    <span class="range-sep">to</span>
                    <mat-form-field appearance="outline" subscriptSizing="dynamic" class="range-field">
                      <input matInput type="number" formControlName="rangeEnd"
                        min="1" [max]="data.totalPages" placeholder="To">
                    </mat-form-field>
                  </span>
                </mat-radio-button>
                <mat-radio-button value="odd">Odd pages only</mat-radio-button>
                <mat-radio-button value="even">Even pages only</mat-radio-button>
              </mat-radio-group>
            </div>

            <div class="copies-row">
              <mat-form-field appearance="outline" class="copies-field">
                <mat-label>Copies</mat-label>
                <input matInput type="number" formControlName="copies" min="1" max="999">
              </mat-form-field>
              <mat-checkbox formControlName="collate">Collate</mat-checkbox>
            </div>

            <mat-divider></mat-divider>

            <div class="section">
              <label class="section-label">Layout</label>
              <mat-radio-group formControlName="orientation" class="orientation-options">
                <mat-radio-button value="portrait">
                  <mat-icon>crop_portrait</mat-icon> Portrait
                </mat-radio-button>
                <mat-radio-button value="landscape">
                  <mat-icon>crop_landscape</mat-icon> Landscape
                </mat-radio-button>
              </mat-radio-group>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Page Size</mat-label>
              <mat-select formControlName="pageSize">
                <mat-option *ngFor="let ps of pageSizes" [value]="ps.value">{{ ps.label }}</mat-option>
              </mat-select>
            </mat-form-field>

            <div class="section">
              <label class="section-label">Scale</label>
              <mat-radio-group formControlName="scale" class="scale-options">
                <mat-radio-button value="fit">Fit to page</mat-radio-button>
                <mat-radio-button value="actual">Actual size</mat-radio-button>
                <mat-radio-button value="custom">
                  <span class="custom-scale-input">
                    Custom:
                    <mat-form-field appearance="outline" subscriptSizing="dynamic" class="scale-field">
                      <input matInput type="number" formControlName="customScale" min="1" max="1000">
                    </mat-form-field>
                    %
                  </span>
                </mat-radio-button>
              </mat-radio-group>
            </div>

            <div class="section">
              <label class="section-label">Margins</label>
              <mat-radio-group formControlName="margins" class="margins-options">
                <mat-radio-button value="default">Default</mat-radio-button>
                <mat-radio-button value="none">None</mat-radio-button>
                <mat-radio-button value="custom">
                  <span class="custom-margins">Custom</span>
                </mat-radio-button>
              </mat-radio-group>
              <div class="margin-inputs" *ngIf="printForm.get('margins')?.value === 'custom'">
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="margin-field">
                  <mat-label>Top</mat-label>
                  <input matInput type="number" formControlName="marginTop" placeholder="0">
                  <span matSuffix>mm</span>
                </mat-form-field>
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="margin-field">
                  <mat-label>Bottom</mat-label>
                  <input matInput type="number" formControlName="marginBottom" placeholder="0">
                  <span matSuffix>mm</span>
                </mat-form-field>
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="margin-field">
                  <mat-label>Left</mat-label>
                  <input matInput type="number" formControlName="marginLeft" placeholder="0">
                  <span matSuffix>mm</span>
                </mat-form-field>
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="margin-field">
                  <mat-label>Right</mat-label>
                  <input matInput type="number" formControlName="marginRight" placeholder="0">
                  <span matSuffix>mm</span>
                </mat-form-field>
              </div>
            </div>
          </div>

          <div class="print-preview">
            <div class="preview-header">Print Preview</div>
            <div class="preview-thumbnail" *ngIf="data.previewThumbnail">
              <img [src]="data.previewThumbnail" alt="Page preview">
            </div>
            <div class="preview-thumbnail placeholder" *ngIf="!data.previewThumbnail">
              <mat-icon>picture_as_pdf</mat-icon>
              <span>Preview not available</span>
            </div>
            <div class="preview-summary">
              <div class="summary-item">
                <span>Pages to print:</span>
                <strong>{{ pageCountSummary }}</strong>
              </div>
              <div class="summary-item">
                <span>Total sheets:</span>
                <strong>{{ totalSheets }}</strong>
              </div>
            </div>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="onPrint()"
          [disabled]="printForm.invalid">
          <mat-icon>print</mat-icon> Print
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .print-dialog { min-width: 720px; }
    .print-layout {
      display: grid;
      grid-template-columns: 1fr 240px;
      gap: 24px;
    }
    .print-options { display: flex; flex-direction: column; gap: 12px; }
    .full-width { width: 100%; }
    .section { margin: 4px 0; }
    .section-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--text-secondary, #666);
      margin-bottom: 8px;
      letter-spacing: 0.5px;
    }
    .range-options, .scale-options, .margins-options {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .range-inputs {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .range-field { width: 70px; }
    .range-sep { margin: 0 4px; color: var(--text-secondary, #666); }
    .copies-row {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .copies-field { width: 100px; }
    .orientation-options {
      display: flex;
      gap: 16px;
    }
    .orientation-options mat-icon { margin-right: 4px; vertical-align: middle; }
    .custom-scale-input {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .scale-field { width: 80px; }
    .custom-margins { margin-right: 8px; }
    .margin-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 8px;
    }
    .margin-field { width: 100%; }
    .print-preview {
      background: var(--surface-bg, #f5f5f5);
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .preview-header {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--text-secondary, #666);
      letter-spacing: 0.5px;
    }
    .preview-thumbnail {
      width: 100%;
      aspect-ratio: 210/297;
      background: white;
      border-radius: 4px;
      overflow: hidden;
      box-shadow: 0 1px 4px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .preview-thumbnail img { width: 100%; height: 100%; object-fit: contain; }
    .preview-thumbnail.placeholder {
      flex-direction: column;
      gap: 8px;
      color: var(--text-hint, #999);
      font-size: 12px;
      background: #e8e8e8;
    }
    .preview-thumbnail.placeholder mat-icon { font-size: 48px; width: 48px; height: 48px; }
    .preview-summary {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
    }
    .summary-item {
      display: flex;
      justify-content: space-between;
      color: var(--text-secondary, #666);
    }
  `]
})
export class PrintDialogComponent {
  pageSizes = PAGE_SIZES;

  printForm = new FormGroup({
    printer: new FormControl((this.data.printers && this.data.printers[0]) || 'Save as PDF'),
    rangeType: new FormControl('all'),
    rangeStart: new FormControl(1),
    rangeEnd: new FormControl(this.data.totalPages),
    copies: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(999)]),
    collate: new FormControl(true),
    orientation: new FormControl('portrait'),
    pageSize: new FormControl('A4'),
    scale: new FormControl('fit'),
    customScale: new FormControl(100, [Validators.min(1), Validators.max(1000)]),
    margins: new FormControl('default'),
    marginTop: new FormControl(0),
    marginBottom: new FormControl(0),
    marginLeft: new FormControl(0),
    marginRight: new FormControl(0)
  });

  get pageCountSummary(): string {
    const rangeType = this.printForm.get('rangeType')?.value;
    if (rangeType === 'all') return `${this.data.totalPages} pages`;
    if (rangeType === 'current') return `1 page (page ${this.data.currentPage})`;
    if (rangeType === 'range') {
      const start = this.printForm.get('rangeStart')?.value || 1;
      const end = this.printForm.get('rangeEnd')?.value || this.data.totalPages;
      const count = Math.max(0, end - start + 1);
      return `${count} pages (${start}-${end})`;
    }
    if (rangeType === 'odd') return `${Math.ceil(this.data.totalPages / 2)} pages (odd)`;
    if (rangeType === 'even') return `${Math.floor(this.data.totalPages / 2)} pages (even)`;
    return '—';
  }

  get totalSheets(): string {
    const copies = this.printForm.get('copies')?.value || 1;
    const collate = this.printForm.get('collate')?.value;
    const rangeType = this.printForm.get('rangeType')?.value;
    let pages = this.data.totalPages;
    if (rangeType === 'current') pages = 1;
    else if (rangeType === 'odd') pages = Math.ceil(this.data.totalPages / 2);
    else if (rangeType === 'even') pages = Math.floor(this.data.totalPages / 2);
    else if (rangeType === 'range') {
      const start = this.printForm.get('rangeStart')?.value || 1;
      const end = this.printForm.get('rangeEnd')?.value || this.data.totalPages;
      pages = Math.max(0, end - start + 1);
    }
    return `${pages * copies} sheets`;
  }

  constructor(
    public dialogRef: MatDialogRef<PrintDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PrintDialogData
  ) {}

  onPrint(): void {
    if (this.printForm.valid) {
      const value = this.printForm.value;
      const result: PrintOptions = {
        printer: value.printer || undefined,
        range: {
          type: value.rangeType as PrintRange['type'],
          startPage: value.rangeType === 'range' ? value.rangeStart : undefined,
          endPage: value.rangeType === 'range' ? value.rangeEnd : undefined
        },
        copies: value.copies || 1,
        collate: value.collate || false,
        layout: {
          orientation: value.orientation as 'portrait' | 'landscape',
          pageSize: value.pageSize || 'A4',
          scale: value.scale as 'fit' | 'actual' | 'custom',
          customScale: value.scale === 'custom' ? value.customScale : undefined,
          margins: value.margins as 'default' | 'none' | 'custom',
          ...(value.margins === 'custom' ? {
            marginTop: value.marginTop,
            marginBottom: value.marginBottom,
            marginLeft: value.marginLeft,
            marginRight: value.marginRight
          } : {})
        }
      };
      this.dialogRef.close(result);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
