import { Directive, ElementRef, Output, EventEmitter, OnDestroy, AfterViewInit } from '@angular/core';

@Directive({
  selector: '[dfResizeObserver]',
  standalone: false
})
export class ResizeObserverDirective implements AfterViewInit, OnDestroy {
  @Output() sizeChanged = new EventEmitter<DOMRectReadOnly>();

  private observer: ResizeObserver | null = null;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        this.sizeChanged.emit(entry.contentRect);
      }
    });
    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
