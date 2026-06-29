import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';
import { CollaborationPanelComponent } from './components/collaboration-panel/collaboration-panel.component';
import { PresenceIndicatorComponent } from './components/presence-indicator/presence-indicator.component';
import { ShareDialogComponent } from './components/share-dialog/share-dialog.component';
import { ActivityFeedComponent } from './components/activity-feed/activity-feed.component';

const routes: Routes = [
  {
    path: '',
    component: CollaborationPanelComponent
  }
];

@NgModule({
  declarations: [
    CollaborationPanelComponent,
    PresenceIndicatorComponent,
    ShareDialogComponent,
    ActivityFeedComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    SharedModule
  ],
  exports: [
    PresenceIndicatorComponent,
    CollaborationPanelComponent,
    ActivityFeedComponent
  ]
})
export class CollaborationModule {}
