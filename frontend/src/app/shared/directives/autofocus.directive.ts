import { Directive, ElementRef, AfterViewInit } from '@angular/core';

@Directive({
  selector: '[dfAutofocus]',
  standalone: false
})
export class AutofocusDirective implements AfterViewInit {
  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    setTimeout(() => this.el.nativeElement.focus(), 100);
  }
}
