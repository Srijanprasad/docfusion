import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { uanalyticsComponent } from './pages/analytics.component';

const routes: Routes = [{ path: '', component: uanalyticsComponent }];

@NgModule({
  declarations: [uanalyticsComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class uanalyticsModule {}
