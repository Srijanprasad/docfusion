import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { unotificationComponent } from './pages/notification.component';

const routes: Routes = [{ path: '', component: unotificationComponent }];

@NgModule({
  declarations: [unotificationComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class unotificationModule {}
