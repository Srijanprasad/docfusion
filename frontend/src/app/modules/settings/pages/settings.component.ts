import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { GeneralSettingsComponent } from '../components/general-settings/general-settings.component';
import { AppearanceSettingsComponent } from '../components/appearance-settings/appearance-settings.component';
import { ReaderSettingsComponent } from '../components/reader-settings/reader-settings.component';
import { AnnotationSettingsComponent } from '../components/annotation-settings/annotation-settings.component';
import { ShortcutsSettingsComponent } from '../components/shortcuts-settings/shortcuts-settings.component';

@Component({
  standalone: false,
  selector: 'df-settings',
  template: `
    <div class="settings-page">
      <df-page-header title="Settings" subtitle="Customize your DocFusion experience">
      </df-page-header>

      <mat-tab-group dynamicHeight (selectedTabChange)="onTabChange($event)">
        <mat-tab label="General">
          <ng-template matTabContent>
            <df-general-settings></df-general-settings>
          </ng-template>
        </mat-tab>

        <mat-tab label="Appearance">
          <ng-template matTabContent>
            <df-appearance-settings></df-appearance-settings>
          </ng-template>
        </mat-tab>

        <mat-tab label="Reader">
          <ng-template matTabContent>
            <df-reader-settings></df-reader-settings>
          </ng-template>
        </mat-tab>

        <mat-tab label="Annotations">
          <ng-template matTabContent>
            <df-annotation-settings></df-annotation-settings>
          </ng-template>
        </mat-tab>

        <mat-tab label="Shortcuts">
          <ng-template matTabContent>
            <df-shortcuts-settings></df-shortcuts-settings>
          </ng-template>
        </mat-tab>
      </mat-tab-group>
    </div>
  `
})
export class SettingsComponent {
  constructor() {}

  onTabChange(event: any): void {
  }
}
