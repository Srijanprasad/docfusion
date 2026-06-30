import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PageOrganizerComponent } from './pages/page-organizer.component';

const routes: Routes = [{ path: '', component: PageOrganizerComponent }];

@NgModule({
  declarations: [PageOrganizerComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class PageManagerModule {}
