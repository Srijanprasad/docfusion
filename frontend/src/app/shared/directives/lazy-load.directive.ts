import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
  selector: '[dfLazyLoad]',
  standalone: false
})
export class LazyLoadDirective implements OnInit {
  @Input() lazyLoadSrc = '';

  constructor(private el: ElementRef<HTMLImageElement>) {}

  ngOnInit(): void {
    if (this.lazyLoadSrc && this.el.nativeElement instanceof HTMLImageElement) {
      this.el.nativeElement.src = this.lazyLoadSrc;
    }
  }
}
