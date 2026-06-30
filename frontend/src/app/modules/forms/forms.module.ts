import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PdfFormsComponent } from './pages/pdf-forms.component';

const routes: Routes = [{ path: '', component: PdfFormsComponent }];

@NgModule({
  declarations: [PdfFormsComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class FormsModule {}
