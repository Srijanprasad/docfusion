import { Injectable, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CollaborationWebSocketService implements OnDestroy {
  private readonly wsUrl = environment.wsUrl;
  private client: Client | null = null;
  private connectionSubject = new BehaviorSubject<boolean>(false);
  private destroy$ = new Subject<void>();
  private subscribedTopics = new Set<string>();

  constructor(private store: Store) {}

  connect(token: string): void {
    if (this.client?.active) return;

    this.client = new Client({
      webSocketFactory: () => new SockJS(this.wsUrl),
      connectHeaders: { Authorization: `Bearer ${token}` },
      debug: () => {},
      onConnect: () => {
        this.connectionSubject.next(true);
        this.resubscribe();
      },
      onDisconnect: () => {
        this.connectionSubject.next(false);
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame.headers['message']);
        this.connectionSubject.next(false);
      },
      onWebSocketClose: () => {
        this.connectionSubject.next(false);
      }
    });

    this.client.activate();
  }

  disconnect(): void {
    if (this.client) {
      this.subscribedTopics.clear();
      this.client.deactivate();
      this.connectionSubject.next(false);
    }
  }

  subscribe<T>(topic: string, callback: (message: T) => void): void {
    this.subscribedTopics.add(topic);

    if (this.client?.active) {
      this.client.subscribe(topic, (msg: IMessage) => {
        try {
          callback(JSON.parse(msg.body));
        } catch {
          callback(msg.body as T);
        }
      });
    } else {
      this.connectionSubject.pipe(
        filter(connected => connected),
        takeUntil(this.destroy$)
      ).subscribe(() => {
        if (this.client?.active) {
          this.client.subscribe(topic, (msg: IMessage) => {
            try {
              callback(JSON.parse(msg.body));
            } catch {
              callback(msg.body as T);
            }
          });
        }
      });
    }
  }

  send(destination: string, body: any): void {
    if (this.client?.active) {
      this.client.publish({ destination, body: JSON.stringify(body) });
    }
  }

  isConnected(): Observable<boolean> {
    return this.connectionSubject.asObservable();
  }

  private resubscribe(): void {
    if (!this.client?.active) return;
    this.subscribedTopics.forEach(topic => {
      // Subscriptions are handled lazily on connect
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.disconnect();
  }
}
