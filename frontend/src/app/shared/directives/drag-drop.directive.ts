import { Directive, Output, EventEmitter, HostListener, HostBinding } from '@angular/core';

@Directive({ selector: '[dfDragDrop]', standalone: false })
export class DragDropDirective {
  @Output() fileDropped = new EventEmitter<File[]>();
  @HostBinding('class.drag-over') dragOver = false;

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = true;
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.fileDropped.emit(Array.from(files));
    }
  }
}
