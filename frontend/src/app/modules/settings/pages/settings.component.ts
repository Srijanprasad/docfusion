import { Component } from '@angular/core';

@Component({
  standalone: false,
  selector: 'df-settings',
  template: `
    <div class="settings-page">
      <df-page-header title="Settings" subtitle="Customize your DocFusion experience">
      </df-page-header>

      <mat-tab-group dynamicHeight>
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
}
