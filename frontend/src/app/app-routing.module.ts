import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./modules/dashboard/dashboard.module').then(m => m.DashboardModule),
        data: { title: 'Dashboard' }
      },
      {
        path: 'documents',
        loadChildren: () => import('./modules/document/document.module').then(m => m.DocumentModule),
        data: { title: 'Documents' }
      },
      {
        path: 'reader/:id',
        loadChildren: () => import('./modules/reader/reader.module').then(m => m.ReaderModule),
        data: { title: 'Document Reader' }
      },
      {
        path: 'bookmarks',
        loadChildren: () => import('./modules/bookmark/bookmark.module').then(m => m.ubookmarkModule),
        data: { title: 'Bookmarks' }
      },
      {
        path: 'annotations',
        loadChildren: () => import('./modules/annotation/annotation.module').then(m => m.uannotationModule),
        data: { title: 'Annotations' }
      },
      {
        path: 'converter',
        loadChildren: () => import('./modules/converter/converter.module').then(m => m.uconverterModule),
        data: { title: 'Converter' }
      },
      {
        path: 'ocr',
        loadChildren: () => import('./modules/ocr/ocr.module').then(m => m.uocrModule),
        data: { title: 'OCR' }
      },
      {
        path: 'search',
        loadChildren: () => import('./modules/search/search.module').then(m => m.usearchModule),
        data: { title: 'Search' }
      },
      {
        path: 'analytics',
        loadChildren: () => import('./modules/analytics/analytics.module').then(m => m.uanalyticsModule),
        data: { title: 'Analytics' }
      },
      {
        path: 'settings',
        loadChildren: () => import('./modules/settings/settings.module').then(m => m.SettingsModule),
        data: { title: 'Settings' }
      },
      {
        path: 'notifications',
        loadChildren: () => import('./modules/notification/notification.module').then(m => m.unotificationModule),
        data: { title: 'Notifications' }
      },
      {
        path: 'collaboration',
        loadChildren: () => import('./modules/collaboration/collaboration.module').then(m => m.CollaborationModule),
        data: { title: 'Collaboration' }
      },
      {
        path: 'plugins',
        loadChildren: () => import('./modules/plugin/plugin.module').then(m => m.PluginModule),
        data: { title: 'Plugins' }
      },
      {
        path: 'sync',
        loadChildren: () => import('./modules/sync/sync.module').then(m => m.SyncModule),
        data: { title: 'Sync' }
      },
      {
        path: 'forms',
        loadChildren: () => import('./modules/forms/forms.module').then(m => m.FormsModule),
        data: { title: 'PDF Forms' }
      },
      {
        path: 'signature',
        loadChildren: () => import('./modules/signature/signature.module').then(m => m.SignatureModule),
        data: { title: 'Signature Manager' }
      },
      {
        path: 'page-manager',
        loadChildren: () => import('./modules/page-manager/page-manager.module').then(m => m.PageManagerModule),
        data: { title: 'Page Organizer' }
      },
      {
        path: 'document-info',
        loadChildren: () => import('./modules/document-info/document-info.module').then(m => m.DocumentInfoModule),
        data: { title: 'Document Information' }
      },
      {
        path: 'admin',
        loadChildren: () => import('./modules/admin/admin.module').then(m => m.uadminModule),
        canActivate: [RoleGuard],
        data: { title: 'Admin', roles: ['ROLE_ADMIN', 'ROLE_SUPER_ADMIN'] }
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    enableTracing: false,
    useHash: false,
    scrollPositionRestoration: 'enabled',
    anchorScrolling: 'enabled',
    paramsInheritanceStrategy: 'always'
  })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
