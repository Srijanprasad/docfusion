import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MaterialModule } from '../material.module';
import { PrimeNgModule } from '../primeng.module';
import { PipesModule } from '../pipes/pipes.module';
import { DirectivesModule } from '../directives/directives.module';

import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from './empty-state/empty-state.component';
import { LoadingOverlayComponent } from './loading-overlay/loading-overlay.component';
import { PageHeaderComponent } from './page-header/page-header.component';
import { SearchInputComponent } from './search-input/search-input.component';
import { SmartResumeDialogComponent } from './smart-resume-dialog/smart-resume-dialog.component';
import { FileIconComponent } from './file-icon/file-icon.component';
import { ToastContainerComponent } from './toast-container/toast-container.component';
import { ProgressCardComponent } from './progress-card/progress-card.component';

@NgModule({
  declarations: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    LoadingOverlayComponent,
    SearchInputComponent,
    SmartResumeDialogComponent,
    FileIconComponent,
    ToastContainerComponent,
    ProgressCardComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MaterialModule,
    PrimeNgModule,
    PipesModule,
    DirectivesModule,
    PageHeaderComponent
  ],
  exports: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    LoadingOverlayComponent,
    PageHeaderComponent,
    SearchInputComponent,
    SmartResumeDialogComponent,
    FileIconComponent,
    ToastContainerComponent,
    ProgressCardComponent
  ]
})
export class ComponentsModule {}
