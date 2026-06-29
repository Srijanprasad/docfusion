import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { usearchComponent } from './pages/search.component';

const routes: Routes = [{ path: '', component: usearchComponent }];

@NgModule({
  declarations: [usearchComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class usearchModule {}
