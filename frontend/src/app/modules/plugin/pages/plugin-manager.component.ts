import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { PluginInfo } from '../../../core/store/plugin/plugin.model';
import { PluginActions } from '../../../core/store/plugin/plugin.actions';
import { selectAllPlugins, selectLoading } from '../../../core/store/plugin/plugin.selectors';
import { PluginApiService } from '../services/plugin-api.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  standalone: false,
  selector: 'df-plugin-manager',
  template: `
    <div class="plugin-manager-page">
      <df-page-header title="Plugin Manager" subtitle="Install, enable, and configure plugins">
      </df-page-header>

      <div class="plugin-actions">
        <button mat-raised-button color="primary" (click)="scanForPlugins()">
          <mat-icon>refresh</mat-icon>
          Scan for Plugins
        </button>
      </div>

      <div class="plugin-grid" *ngIf="(plugins$ | async)?.length; else emptyState">
        <mat-card class="plugin-card" *ngFor="let plugin of plugins$ | async">
          <mat-card-header>
            <mat-icon mat-card-avatar class="plugin-icon">
              {{ plugin.icon || 'extension' }}
            </mat-icon>
            <mat-card-title>{{ plugin.name }}</mat-card-title>
            <mat-card-subtitle>v{{ plugin.version }}</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <p class="plugin-description">{{ plugin.description || 'No description' }}</p>

            <div class="plugin-meta" *ngIf="plugin.author">
              <span class="meta-label">Author:</span>
              <span>{{ plugin.author }}</span>
            </div>

            <div class="plugin-status-row">
              <mat-chip [class]="'status-' + plugin.status.toLowerCase()" highlighted>
                {{ plugin.status }}
              </mat-chip>
              <span *ngIf="plugin.errorMessage" class="plugin-error">
                {{ plugin.errorMessage }}
              </span>
            </div>
          </mat-card-content>

          <mat-card-actions>
            <mat-slide-toggle
              [checked]="plugin.status === 'ENABLED'"
              (change)="togglePlugin(plugin)">
              {{ plugin.status === 'ENABLED' ? 'Enabled' : 'Disabled' }}
            </mat-slide-toggle>

            <button mat-icon-button [matMenuTriggerFor]="pluginMenu" class="plugin-more">
              <mat-icon>more_vert</mat-icon>
            </button>

            <mat-menu #pluginMenu="matMenu">
              <button mat-menu-item (click)="uninstall(plugin)">
                <mat-icon color="warn">delete</mat-icon>
                <span>Uninstall</span>
              </button>
            </mat-menu>
          </mat-card-actions>
        </mat-card>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">
          <mat-icon class="empty-icon">extension_off</mat-icon>
          <h3>No Plugins Installed</h3>
          <p>Place plugin JAR files in the plugins directory or scan for available plugins.</p>
        </div>
      </ng-template>
    </div>
  `
})
export class PluginManagerComponent implements OnInit {
  plugins$: Observable<PluginInfo[]>;
  loading$: Observable<boolean>;

  constructor(
    private store: Store,
    private pluginApi: PluginApiService
  ) {
    this.plugins$ = this.store.select(selectAllPlugins);
    this.loading$ = this.store.select(selectLoading);
  }

  ngOnInit(): void {
    this.store.dispatch(PluginActions.loadPlugins());
    this.pluginApi.getAll().subscribe({
      next: (plugins) => this.store.dispatch(PluginActions.loadPluginsSuccess({ plugins })),
      error: (err) => this.store.dispatch(PluginActions.loadPluginsFailure({ error: err.message }))
    });
  }

  togglePlugin(plugin: PluginInfo): void {
    if (plugin.status === 'ENABLED') {
      this.pluginApi.disable(plugin.id).subscribe({
        next: (p) => this.store.dispatch(PluginActions.disablePluginSuccess({ plugin: p }))
      });
    } else {
      this.pluginApi.enable(plugin.id).subscribe({
        next: (p) => this.store.dispatch(PluginActions.enablePluginSuccess({ plugin: p }))
      });
    }
  }

  uninstall(plugin: PluginInfo): void {
    this.pluginApi.uninstall(plugin.id).subscribe({
      next: () => this.store.dispatch(PluginActions.uninstallPluginSuccess({ id: plugin.id }))
    });
  }

  scanForPlugins(): void {
    this.pluginApi.scan().subscribe(() => {
      this.pluginApi.getAll().subscribe({
        next: (plugins) => this.store.dispatch(PluginActions.loadPluginsSuccess({ plugins }))
      });
    });
  }
}
