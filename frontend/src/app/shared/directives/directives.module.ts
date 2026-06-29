import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropDirective } from './drag-drop.directive';
import { ClickOutsideDirective } from './click-outside.directive';
import { LongPressDirective } from './long-press.directive';
import { InfiniteScrollDirective } from './infinite-scroll.directive';
import { LazyLoadDirective } from './lazy-load.directive';
import { AutofocusDirective } from './autofocus.directive';
import { ResizeObserverDirective } from './resize-observer.directive';

@NgModule({
  declarations: [
    DragDropDirective,
    ClickOutsideDirective,
    LongPressDirective,
    InfiniteScrollDirective,
    LazyLoadDirective,
    AutofocusDirective,
    ResizeObserverDirective
  ],
  imports: [CommonModule],
  exports: [
    DragDropDirective,
    ClickOutsideDirective,
    LongPressDirective,
    InfiniteScrollDirective,
    LazyLoadDirective,
    AutofocusDirective,
    ResizeObserverDirective
  ]
})
export class DirectivesModule {}
