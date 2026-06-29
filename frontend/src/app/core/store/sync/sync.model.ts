export interface SyncState {
  online: boolean;
  syncing: boolean;
  pendingCount: number;
  lastSyncAt: number | null;
  items: SyncQueueItem[];
  conflicts: SyncConflict[];
  error: string | null;
}

export interface SyncQueueItem {
  id: string;
  entityType: string;
  entityId: string;
  operation: 'CREATE' | 'UPDATE' | 'DELETE';
  payload: string;
  clientVersion: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  retryCount: number;
  maxRetries: number;
  errorMessage?: string;
  createdAt: number;
}

export interface SyncConflict {
  id: string;
  entityType: string;
  entityId: string;
  clientPayload: string;
  serverPayload: string;
  mergedPayload?: string;
  resolution: 'NONE' | 'USE_CLIENT' | 'USE_SERVER' | 'MERGE';
  createdAt: number;
}

export const initialSyncState: SyncState = {
  online: navigator.onLine,
  syncing: false,
  pendingCount: 0,
  lastSyncAt: null,
  items: [],
  conflicts: [],
  error: null
};
