import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileSizePipe } from './file-size.pipe';
import { TimeAgoPipe } from './time-ago.pipe';
import { TruncatePipe } from './truncate.pipe';
import { SafeHtmlPipe } from './safe-html.pipe';
import { HighlightPipe } from './highlight.pipe';
import { FileIconPipe } from './file-icon.pipe';
import { ReadingTimePipe } from './reading-time.pipe';

@NgModule({
  declarations: [
    FileSizePipe,
    TimeAgoPipe,
    TruncatePipe,
    SafeHtmlPipe,
    HighlightPipe,
    FileIconPipe,
    ReadingTimePipe
  ],
  imports: [CommonModule],
  exports: [
    FileSizePipe,
    TimeAgoPipe,
    TruncatePipe,
    SafeHtmlPipe,
    HighlightPipe,
    FileIconPipe,
    ReadingTimePipe
  ]
})
export class PipesModule {}
