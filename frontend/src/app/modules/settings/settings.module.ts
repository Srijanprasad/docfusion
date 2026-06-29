import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { SharedModule } from '../../shared/shared.module';
import { SettingsComponent } from './pages/settings.component';
import { GeneralSettingsComponent } from './components/general-settings/general-settings.component';
import { AppearanceSettingsComponent } from './components/appearance-settings/appearance-settings.component';
import { ReaderSettingsComponent } from './components/reader-settings/reader-settings.component';
import { AnnotationSettingsComponent } from './components/annotation-settings/annotation-settings.component';
import { ShortcutsSettingsComponent } from './components/shortcuts-settings/shortcuts-settings.component';

const routes: Routes = [{ path: '', component: SettingsComponent }];

@NgModule({
  declarations: [SettingsComponent],
  imports: [
    CommonModule,
    MatTabsModule,
    SharedModule,
    GeneralSettingsComponent,
    AppearanceSettingsComponent,
    ReaderSettingsComponent,
    AnnotationSettingsComponent,
    ShortcutsSettingsComponent,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class SettingsModule {}
