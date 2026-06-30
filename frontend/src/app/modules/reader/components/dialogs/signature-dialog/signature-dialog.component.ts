import { Component, Inject, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup } from '@angular/forms';

export interface SavedSignature {
  id: string;
  label: string;
  type: 'draw' | 'type' | 'upload';
  data: string;
  createdAt: Date;
}

export interface SignaturePosition {
  x: number;
  y: number;
  pageNumber: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
}

export interface SignatureResult {
  type: 'draw' | 'type' | 'upload';
  data: string;
  label: string;
  remember: boolean;
  position: SignaturePosition;
}

export interface SignatureDialogData {
  pageNumber: number;
  totalPages: number;
  savedSignatures?: SavedSignature[];
}

const FONT_OPTIONS = [
  'Arial',
  'Helvetica',
  'Times New Roman',
  'Courier New',
  'Georgia',
  'Palatino',
  'Comic Sans MS',
  'Brush Script MT',
  'Pacifico',
  'Dancing Script'
];

@Component({
  selector: 'df-signature-dialog',
  standalone: false,
  template: `
    <div class="signature-dialog">
      <h2 mat-dialog-title>Digital Signature</h2>

      <mat-dialog-content>
        <mat-tab-group (selectedTabChange)="onTabChange($event)">
          <mat-tab label="Draw">
            <div class="tab-content">
              <div class="draw-controls">
                <mat-form-field appearance="outline" subscriptSizing="dynamic">
                  <mat-label>Stroke Color</mat-label>
                  <input matInput type="color" [formControl]="strokeColor">
                </mat-form-field>
                <mat-form-field appearance="outline" subscriptSizing="dynamic">
                  <mat-label>Width</mat-label>
                  <mat-select [formControl]="strokeWidth">
                    <mat-option [value]="1">1px</mat-option>
                    <mat-option [value]="2">2px</mat-option>
                    <mat-option [value]="3">3px</mat-option>
                    <mat-option [value]="4">4px</mat-option>
                    <mat-option [value]="5">5px</mat-option>
                  </mat-select>
                </mat-form-field>
                <button mat-stroked-button (click)="clearCanvas()">
                  <mat-icon>delete</mat-icon> Clear
                </button>
              </div>
              <div class="canvas-wrapper">
                <canvas #signatureCanvas
                  (mousedown)="startDraw($event)"
                  (mousemove)="draw($event)"
                  (mouseup)="stopDraw()"
                  (mouseleave)="stopDraw()"
                  (touchstart)="startDrawTouch($event)"
                  (touchmove)="drawTouch($event)"
                  (touchend)="stopDraw()">
                </canvas>
              </div>
            </div>
          </mat-tab>

          <mat-tab label="Type">
            <div class="tab-content">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Signature Text</mat-label>
                <input matInput [formControl]="typedText" placeholder="Type your signature">
              </mat-form-field>

              <div class="type-controls">
                <mat-form-field appearance="outline" subscriptSizing="dynamic">
                  <mat-label>Font</mat-label>
                  <mat-select [formControl]="selectedFont">
                    <mat-option *ngFor="let f of fontOptions" [value]="f">{{ f }}</mat-option>
                  </mat-select>
                </mat-form-field>

                <div class="font-style-toggles">
                  <button mat-icon-button [class.active]="fontItalic"
                    (click)="fontItalic = !fontItalic" matTooltip="Italic">
                    <mat-icon>format_italic</mat-icon>
                  </button>
                  <button mat-icon-button [class.active]="fontBold"
                    (click)="fontBold = !fontBold" matTooltip="Bold">
                    <mat-icon>format_bold</mat-icon>
                  </button>
                </div>
              </div>

              <div class="signature-preview" *ngIf="typedText.value">
                <label class="preview-label">Preview:</label>
                <div class="preview-text" [style.font-family]="selectedFont.value"
                  [style.font-style]="fontItalic ? 'italic' : 'normal'"
                  [style.font-weight]="fontBold ? 'bold' : 'normal'">
                  {{ typedText.value }}
                </div>
              </div>
            </div>
          </mat-tab>

          <mat-tab label="Upload">
            <div class="tab-content">
              <div class="upload-area"
                (dragover)="onDragOver($event)"
                (dragleave)="onDragLeave($event)"
                (drop)="onDrop($event)"
                [class.drag-over]="isDragOver">
                <input #fileInput type="file" accept="image/png,image/jpeg,image/jpg"
                  (change)="onFileSelected($event)" hidden>
                <mat-icon>cloud_upload</mat-icon>
                <p>Drag & drop an image here or</p>
                <button mat-stroked-button (click)="fileInput.click()">Browse Files</button>
                <p class="upload-hint">Supported: PNG, JPG</p>
              </div>

              <div class="uploaded-preview" *ngIf="uploadedDataUrl">
                <label class="preview-label">Preview:</label>
                <img [src]="uploadedDataUrl" alt="Uploaded signature">
                <button mat-stroked-button color="warn" (click)="clearUpload()">
                  <mat-icon>delete</mat-icon> Remove
                </button>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>

        <div class="signature-meta">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Signature Name/Label</mat-label>
            <input matInput [formControl]="signatureLabel" placeholder="My Signature">
          </mat-form-field>

          <mat-checkbox [formControl]="rememberSignature">Remember signature for later</mat-checkbox>

          <div class="saved-signatures" *ngIf="data.savedSignatures?.length">
            <label class="section-label">Saved Signatures</label>
            <div class="saved-list">
              <button *ngFor="let sig of data.savedSignatures" class="saved-item"
                (click)="useSavedSignature(sig)">
                <img *ngIf="sig.type === 'upload' || sig.type === 'draw'" [src]="sig.data" alt="">
                <span *ngIf="sig.type === 'type'">{{ sig.label }}</span>
                <span class="saved-label">{{ sig.label }}</span>
              </button>
            </div>
          </div>

          <mat-expansion-panel class="position-panel">
            <mat-expansion-panel-header>
              <mat-panel-title>Position & Appearance</mat-panel-title>
            </mat-expansion-panel-header>

            <div class="position-grid">
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>X</mat-label>
                <input matInput type="number" [formControl]="posX">
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Y</mat-label>
                <input matInput type="number" [formControl]="posY">
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Page</mat-label>
                <input matInput type="number" [formControl]="posPage" min="1" [max]="data.totalPages">
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Width</mat-label>
                <input matInput type="number" [formControl]="posWidth" min="10">
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Height</mat-label>
                <input matInput type="number" [formControl]="posHeight" min="10">
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Rotation</mat-label>
                <mat-select [formControl]="posRotation">
                  <mat-option [value]="0">0°</mat-option>
                  <mat-option [value]="90">90°</mat-option>
                  <mat-option [value]="180">180°</mat-option>
                  <mat-option [value]="270">270°</mat-option>
                </mat-select>
              </mat-form-field>
              <div class="opacity-control">
                <label>Opacity: {{ posOpacity.value }}%</label>
                <mat-slider min="0" max="100" step="5">
                  <input matSliderThumb [formControl]="posOpacity">
                </mat-slider>
              </div>
            </div>
          </mat-expansion-panel>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="onSign()"
          [disabled]="!hasSignature">
          <mat-icon>draw</mat-icon> Sign
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .signature-dialog { min-width: 560px; }
    .tab-content { padding: 16px 0; }
    .full-width { width: 100%; }
    .draw-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .canvas-wrapper {
      border: 2px dashed var(--border-color, #ccc);
      border-radius: 8px;
      overflow: hidden;
      background: white;
    }
    .canvas-wrapper canvas {
      display: block;
      width: 100%;
      height: 200px;
      cursor: crosshair;
    }
    .type-controls {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 12px;
    }
    .font-style-toggles { display: flex; gap: 4px; }
    .font-style-toggles .active { color: var(--primary, #1976d2); background: rgba(25,118,210,0.1); }
    .signature-preview, .uploaded-preview { margin: 12px 0; }
    .preview-label {
      display: block;
      font-size: 12px;
      color: var(--text-secondary, #666);
      margin-bottom: 4px;
    }
    .preview-text {
      font-size: 48px;
      padding: 16px;
      border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 8px;
      text-align: center;
      background: white;
      min-height: 60px;
      color: #000;
    }
    .upload-area {
      border: 2px dashed var(--border-color, #ccc);
      border-radius: 8px;
      padding: 32px;
      text-align: center;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s;
    }
    .upload-area:hover { border-color: var(--primary, #1976d2); }
    .upload-area.drag-over {
      border-color: var(--primary, #1976d2);
      background: rgba(25,118,210,0.05);
    }
    .upload-area mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--text-hint, #999); }
    .upload-area p { margin: 8px 0; color: var(--text-secondary, #666); }
    .upload-hint { font-size: 12px; }
    .uploaded-preview img {
      max-width: 100%;
      max-height: 120px;
      border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 8px;
      display: block;
      margin-bottom: 8px;
    }
    .signature-meta {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid var(--border-color, #e0e0e0);
    }
    .section-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--text-secondary, #666);
      margin-bottom: 8px;
      letter-spacing: 0.5px;
    }
    .saved-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .saved-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 8px 12px;
      border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 8px;
      background: transparent;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .saved-item:hover { border-color: var(--primary, #1976d2); }
    .saved-item img { max-height: 40px; max-width: 100px; }
    .saved-label { font-size: 11px; color: var(--text-secondary, #666); }
    .position-panel { box-shadow: none !important; border: 1px solid var(--border-color, #e0e0e0); }
    .position-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 8px;
      padding-top: 8px;
    }
    .opacity-control {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .opacity-control label { font-size: 13px; color: var(--text-secondary, #666); }
  `]
})
export class SignatureDialogComponent implements AfterViewInit, OnDestroy {
  @ViewChild('signatureCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  fontOptions = FONT_OPTIONS;

  activeTab = 0;
  isDrawing = false;
  private ctx!: CanvasRenderingContext2D | null;

  typedText = new FormControl('');
  selectedFont = new FormControl('Brush Script MT');
  fontItalic = false;
  fontBold = false;

  isDragOver = false;
  uploadedDataUrl: string | null = null;

  strokeColor = new FormControl('#000000');
  strokeWidth = new FormControl(2);

  signatureLabel = new FormControl('');
  rememberSignature = new FormControl(false);

  posX = new FormControl(100);
  posY = new FormControl(100);
  posPage = new FormControl(this.data.pageNumber);
  posWidth = new FormControl(200);
  posHeight = new FormControl(80);
  posRotation = new FormControl(0);
  posOpacity = new FormControl(100);

  get hasSignature(): boolean {
    if (this.activeTab === 1 && this.typedText.value) return true;
    if (this.activeTab === 2 && this.uploadedDataUrl) return true;
    return false;
  }

  constructor(
    public dialogRef: MatDialogRef<SignatureDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SignatureDialogData
  ) {}

  ngAfterViewInit(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (canvas) {
      this.ctx = canvas.getContext('2d');
      this.setupCanvas();
    }
  }

  ngOnDestroy(): void {
    this.ctx = null;
  }

  private setupCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.parentElement!.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = 200;
    if (this.ctx) {
      this.ctx.strokeStyle = this.strokeColor.value || '#000000';
      this.ctx.lineWidth = this.strokeWidth.value || 2;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
    }
  }

  onTabChange(event: any): void {
    this.activeTab = event.index;
    if (event.index === 0) {
      setTimeout(() => this.setupCanvas(), 50);
    }
  }

  startDraw(event: MouseEvent): void {
    this.isDrawing = true;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (this.ctx) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
    }
  }

  draw(event: MouseEvent): void {
    if (!this.isDrawing || !this.ctx) return;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    this.ctx.strokeStyle = this.strokeColor.value || '#000000';
    this.ctx.lineWidth = this.strokeWidth.value || 2;
    this.ctx.lineTo(x, y);
    this.ctx.stroke();
  }

  startDrawTouch(event: TouchEvent): void {
    event.preventDefault();
    this.isDrawing = true;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const touch = event.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    if (this.ctx) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
    }
  }

  drawTouch(event: TouchEvent): void {
    event.preventDefault();
    if (!this.isDrawing || !this.ctx) return;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const touch = event.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    this.ctx.strokeStyle = this.strokeColor.value || '#000000';
    this.ctx.lineWidth = this.strokeWidth.value || 2;
    this.ctx.lineTo(x, y);
    this.ctx.stroke();
  }

  stopDraw(): void {
    this.isDrawing = false;
  }

  clearCanvas(): void {
    if (!this.ctx) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    const files = event.dataTransfer?.files;
    if (files && files.length) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      this.handleFile(input.files[0]);
    }
  }

  private handleFile(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      this.uploadedDataUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  clearUpload(): void {
    this.uploadedDataUrl = null;
  }

  useSavedSignature(sig: SavedSignature): void {
    if (sig.type === 'draw') {
      this.activeTab = 0;
      setTimeout(() => {
        this.setupCanvas();
        const img = new Image();
        img.onload = () => {
          if (this.ctx) {
            this.ctx.drawImage(img, 0, 0);
          }
        };
        img.src = sig.data;
      }, 100);
    } else if (sig.type === 'type') {
      this.activeTab = 1;
      this.typedText.setValue(sig.label);
    } else {
      this.activeTab = 2;
      this.uploadedDataUrl = sig.data;
    }
    this.signatureLabel.setValue(sig.label);
  }

  onSign(): void {
    let data = '';
    let type: 'draw' | 'type' | 'upload' = 'draw';

    if (this.activeTab === 0) {
      type = 'draw';
      data = this.canvasRef.nativeElement.toDataURL('image/png');
    } else if (this.activeTab === 1) {
      type = 'type';
      data = this.typedText.value || '';
    } else if (this.activeTab === 2 && this.uploadedDataUrl) {
      type = 'upload';
      data = this.uploadedDataUrl;
    }

    if (!data) return;

    this.dialogRef.close({
      type,
      data,
      label: this.signatureLabel.value || 'My Signature',
      remember: this.rememberSignature.value || false,
      position: {
        x: this.posX.value || 100,
        y: this.posY.value || 100,
        pageNumber: this.posPage.value || this.data.pageNumber,
        width: this.posWidth.value || 200,
        height: this.posHeight.value || 80,
        rotation: this.posRotation.value || 0,
        opacity: (this.posOpacity.value || 100) / 100
      }
    } as SignatureResult);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
