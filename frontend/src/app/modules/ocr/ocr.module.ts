import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { uocrComponent } from './pages/ocr.component';

const routes: Routes = [{ path: '', component: uocrComponent }];

@NgModule({
  declarations: [uocrComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class uocrModule {}
