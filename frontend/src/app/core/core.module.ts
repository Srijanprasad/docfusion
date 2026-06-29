import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

import { AuthService } from './services/auth.service';
import { DocumentService } from './services/document.service';
import { BookmarkService } from './services/bookmark.service';
import { AnnotationService } from './services/annotation.service';
import { ReadingSessionService } from './services/reading-session.service';
import { NotificationService } from './services/notification.service';
import { AnalyticsService } from './services/analytics.service';
import { SettingsService } from './services/settings.service';
import { SearchService } from './services/search.service';
import { ConverterService } from './services/converter.service';
import { OcrService } from './services/ocr.service';

import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';
import { UnsavedChangesGuard } from './guards/unsaved-changes.guard';

import { LoadingService } from './services/loading.service';
import { ThemeService } from './services/theme.service';
import { ElectronService } from './services/electron.service';
import { KeyboardShortcutService } from './services/keyboard-shortcut.service';
import { CacheService } from './services/cache.service';
import { LoggerService } from './services/logger.service';

@NgModule({
  imports: [CommonModule, HttpClientModule],
  providers: [
    AuthService,
    DocumentService,
    BookmarkService,
    AnnotationService,
    ReadingSessionService,
    NotificationService,
    AnalyticsService,
    SettingsService,
    SearchService,
    ConverterService,
    OcrService,
    AuthGuard,
    RoleGuard,
    UnsavedChangesGuard,
    LoadingService,
    ThemeService,
    ElectronService,
    KeyboardShortcutService,
    CacheService,
    LoggerService
  ]
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule is already loaded. Import it in the AppModule only.');
    }
  }
}
