import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { DocumentMetadataComponent } from './pages/document-metadata.component';

const routes: Routes = [{ path: '', component: DocumentMetadataComponent }];

@NgModule({
  declarations: [DocumentMetadataComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class DocumentInfoModule {}
