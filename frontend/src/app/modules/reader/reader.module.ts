import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';
import { MaterialModule } from '../../shared/material.module';
import { ViewerPageComponent } from './pages/viewer-page/viewer-page.component';
import { ViewerToolbarComponent } from './components/viewer-toolbar/viewer-toolbar.component';
import { DocumentCanvasComponent } from './components/document-canvas/document-canvas.component';
import { AnnotationOverlayComponent } from './components/annotation-overlay/annotation-overlay.component';
import { ViewerSidebarComponent } from './components/viewer-sidebar/viewer-sidebar.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';

const routes: Routes = [{ path: '', component: ViewerPageComponent }];

@NgModule({
  declarations: [
    ViewerPageComponent,
    ViewerToolbarComponent,
    DocumentCanvasComponent,
    AnnotationOverlayComponent,
    ViewerSidebarComponent,
    SearchBarComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    SharedModule
  ]
})
export class ReaderModule {}
