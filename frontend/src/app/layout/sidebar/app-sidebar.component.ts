import { Component } from '@angular/core';

@Component({
  selector: 'df-app-sidebar',
  standalone: false,
  templateUrl: './app-sidebar.component.html',
  styleUrls: ['./app-sidebar.component.scss']
})
export class AppSidebarComponent {
  navItems = [
    { route: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { route: '/documents', icon: 'folder', label: 'Documents' },
    { route: '/bookmarks', icon: 'bookmark', label: 'Bookmarks' },
    { route: '/annotations', icon: 'edit_note', label: 'Annotations' },
    { route: '/converter', icon: 'swap_horiz', label: 'Converter' },
    { route: '/collaboration', icon: 'group', label: 'Collaboration' },
    { route: '/ocr', icon: 'text_snippet', label: 'OCR' },
    { route: '/search', icon: 'search', label: 'Search' },
    { route: '/analytics', icon: 'analytics', label: 'Analytics' },
    { route: '/plugins', icon: 'extension', label: 'Plugins' },
    { route: '/sync', icon: 'cloud_sync', label: 'Sync' }
  ];

  bottomNavItems = [
    { route: '/settings', icon: 'settings', label: 'Settings' }
  ];
}
