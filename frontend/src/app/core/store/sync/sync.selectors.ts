import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SyncState } from './sync.model';

export const selectSyncState = createFeatureSelector<SyncState>('sync');

export const selectSyncOnline = createSelector(selectSyncState, s => s.online);
export const selectSyncSyncing = createSelector(selectSyncState, s => s.syncing);
export const selectPendingCount = createSelector(selectSyncState, s => s.pendingCount);
export const selectLastSyncAt = createSelector(selectSyncState, s => s.lastSyncAt);
export const selectSyncItems = createSelector(selectSyncState, s => s.items);
export const selectConflicts = createSelector(selectSyncState, s => s.conflicts);
export const selectSyncError = createSelector(selectSyncState, s => s.error);
