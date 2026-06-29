import { createReducer, on } from '@ngrx/store';
import { SyncActions } from './sync.actions';
import { initialSyncState } from './sync.model';
import type { SyncState } from './sync.model';

export type { SyncState };

export const syncReducer = createReducer(
  initialSyncState,

  on(SyncActions.updateStatus, (state, { online, syncing, pendingCount, lastSyncAt }) => ({
    ...state,
    online,
    syncing,
    pendingCount,
    lastSyncAt
  })),

  on(SyncActions.loadItems, (state, { items }) => ({
    ...state,
    items
  })),

  on(SyncActions.loadConflicts, (state, { conflicts }) => ({
    ...state,
    conflicts
  })),

  on(SyncActions.syncStarted, (state) => ({
    ...state,
    syncing: true,
    error: null
  })),

  on(SyncActions.syncCompleted, (state, { timestamp }) => ({
    ...state,
    syncing: false,
    lastSyncAt: timestamp
  })),

  on(SyncActions.syncFailed, (state, { error }) => ({
    ...state,
    syncing: false,
    error
  })),

  on(SyncActions.enqueueItem, (state, { item }) => ({
    ...state,
    items: [...state.items, item],
    pendingCount: state.pendingCount + 1
  })),

  on(SyncActions.removeItem, (state, { id }) => ({
    ...state,
    items: state.items.filter(i => i.id !== id)
  })),

  on(SyncActions.clearError, (state) => ({
    ...state,
    error: null
  }))
);
