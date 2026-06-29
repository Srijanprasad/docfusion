import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { uadminComponent } from './pages/admin.component';

const routes: Routes = [{ path: '', component: uadminComponent }];

@NgModule({
  declarations: [uadminComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class uadminModule {}
