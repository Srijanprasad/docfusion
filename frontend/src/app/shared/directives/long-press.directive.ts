import { Directive, Output, EventEmitter, HostListener } from '@angular/core';

@Directive({
  selector: '[dfLongPress]',
  standalone: false
})
export class LongPressDirective {
  @Output() longPress = new EventEmitter<void>();

  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private readonly DURATION = 500;

  @HostListener('mousedown')
  onMouseDown(): void {
    this.timeoutId = setTimeout(() => {
      this.longPress.emit();
      this.timeoutId = null;
    }, this.DURATION);
  }

  @HostListener('mouseup')
  @HostListener('mouseleave')
  onMouseUpLeave(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}
