import { Directive, Output, EventEmitter, HostListener } from '@angular/core';

@Directive({
  selector: '[dfInfiniteScroll]',
  standalone: false
})
export class InfiniteScrollDirective {
  @Output() scrolled = new EventEmitter<void>();

  private readonly THRESHOLD = 150;

  @HostListener('scroll', ['$event'])
  onScroll(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target) return;
    const distance = target.scrollHeight - target.scrollTop - target.clientHeight;
    if (distance < this.THRESHOLD) {
      this.scrolled.emit();
    }
  }
}
