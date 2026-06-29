import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MaterialModule } from '../shared/material.module';
import { PrimeNgModule } from '../shared/primeng.module';
import { SharedModule } from '../shared/shared.module';

import { MainLayoutComponent } from './main-layout/main-layout.component';
import { AppToolbarComponent } from './toolbar/app-toolbar.component';
import { AppSidebarComponent } from './sidebar/app-sidebar.component';
import { StatusBarComponent } from './status-bar/status-bar.component';
import { SyncIndicatorComponent } from '../modules/sync/components/sync-indicator.component';

@NgModule({
  declarations: [
    MainLayoutComponent,
    AppToolbarComponent,
    AppSidebarComponent,
    StatusBarComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    MaterialModule,
    PrimeNgModule,
    SharedModule,
    SyncIndicatorComponent
  ],
  exports: [
    MainLayoutComponent
  ]
})
export class LayoutModule {}
