import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { IndexedDbService } from './indexed-db.service';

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
  updatedAt?: number;
}

@Injectable({ providedIn: 'root' })
export class SyncQueueService {
  private readonly STORE = 'sync_queue';

  constructor(private db: IndexedDbService) {}

  async enqueue(item: Omit<SyncQueueItem, 'id' | 'clientVersion' | 'status' | 'retryCount' | 'maxRetries' | 'createdAt'>): Promise<SyncQueueItem> {
    const queueItem: SyncQueueItem = {
      id: uuidv4(),
      clientVersion: Date.now(),
      status: 'PENDING',
      retryCount: 0,
      maxRetries: 5,
      createdAt: Date.now(),
      ...item
    };
    await this.db.put(this.STORE, queueItem);
    return queueItem;
  }

  async getPending(): Promise<SyncQueueItem[]> {
    return this.db.getAllByIndex<SyncQueueItem>(this.STORE, 'idx_status', 'PENDING');
  }

  async getAll(): Promise<SyncQueueItem[]> {
    return this.db.getAll<SyncQueueItem>(this.STORE);
  }

  async getByEntity(entityId: string): Promise<SyncQueueItem[]> {
    return this.db.getAllByIndex<SyncQueueItem>(this.STORE, 'idx_entity', entityId);
  }

  async markInProgress(id: string): Promise<void> {
    const item = await this.db.get<SyncQueueItem>(this.STORE, id);
    if (item) {
      item.status = 'IN_PROGRESS';
      item.updatedAt = Date.now();
      await this.db.put(this.STORE, item);
    }
  }

  async markCompleted(id: string): Promise<void> {
    const item = await this.db.get<SyncQueueItem>(this.STORE, id);
    if (item) {
      item.status = 'COMPLETED';
      item.updatedAt = Date.now();
      await this.db.put(this.STORE, item);
    }
  }

  async markFailed(id: string, errorMessage: string): Promise<void> {
    const item = await this.db.get<SyncQueueItem>(this.STORE, id);
    if (item) {
      item.status = 'FAILED';
      item.retryCount++;
      item.errorMessage = errorMessage;
      item.updatedAt = Date.now();
      await this.db.put(this.STORE, item);
    }
  }

  async getPendingCount(): Promise<number> {
    const items = await this.getPending();
    return items.length;
  }

  async clearCompleted(): Promise<void> {
    const all = await this.getAll();
    const completed = all.filter(i => i.status === 'COMPLETED');
    for (const item of completed) {
      await this.db.delete(this.STORE, item.id);
    }
  }

  async retryFailed(): Promise<void> {
    const all = await this.getAll();
    const failed = all.filter(i => i.status === 'FAILED' && i.retryCount < i.maxRetries);
    for (const item of failed) {
      item.status = 'PENDING';
      item.errorMessage = undefined;
      item.updatedAt = Date.now();
      await this.db.put(this.STORE, item);
    }
  }
}
