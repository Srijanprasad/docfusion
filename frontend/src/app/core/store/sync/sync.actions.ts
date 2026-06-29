import { createActionGroup, props } from '@ngrx/store';

export const SyncActions = createActionGroup({
  source: 'Sync',
  events: {
    'Update Status': props<{ online: boolean; syncing: boolean; pendingCount: number; lastSyncAt: number | null }>(),
    'Load Items': props<{ items: any[] }>(),
    'Load Conflicts': props<{ conflicts: any[] }>(),
    'Sync Started': props<{ timestamp: number }>(),
    'Sync Completed': props<{ timestamp: number }>(),
    'Sync Failed': props<{ error: string }>(),
    'Enqueue Item': props<{ item: any }>(),
    'Remove Item': props<{ id: string }>(),
    'Resolve Conflict': props<{ conflictId: string; resolution: string; mergedPayload?: string }>(),
    'Clear Error': props<any>()
  }
});
