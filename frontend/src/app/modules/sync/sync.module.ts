import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SyncQueueComponent } from './components/sync-queue.component';
import { ConflictResolutionComponent } from './components/conflict-resolution.component';

const routes: Routes = [
  { path: '', redirectTo: 'queue', pathMatch: 'full' },
  { path: 'queue', component: SyncQueueComponent, data: { title: 'Sync Queue' } },
  { path: 'conflicts', component: ConflictResolutionComponent, data: { title: 'Sync Conflicts' } }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SyncModule {}
