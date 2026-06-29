export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
  defaultReadingMode: 'scroll' | 'single' | 'continuous';
  defaultZoom: number;
  sidebarDefaultOpen: boolean;
  autoSaveInterval: number;
  enableSmartResume: boolean;
  enableAutoSync: boolean;
  enableNotifications: boolean;
  enableKeyboardShortcuts: boolean;
  confirmBeforeDelete: boolean;
  thumbnailQuality: number;
  maxRecentFiles: number;
  ocrLanguage: string;
  converterQuality: 'draft' | 'standard' | 'high';
  dateFormat: string;
  timeFormat: string;
  weekStartDay: number;
  defaultAnnotationColor: string;
  defaultHighlightColor: string;
  defaultOpacity: number;
  defaultLineWidth: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  language: 'en',
  fontSize: 14,
  fontFamily: 'Inter',
  lineHeight: 1.6,
  defaultReadingMode: 'scroll',
  defaultZoom: 1,
  sidebarDefaultOpen: true,
  autoSaveInterval: 30000,
  enableSmartResume: true,
  enableAutoSync: false,
  enableNotifications: true,
  enableKeyboardShortcuts: true,
  confirmBeforeDelete: true,
  thumbnailQuality: 80,
  maxRecentFiles: 20,
  ocrLanguage: 'eng',
  converterQuality: 'standard',
  dateFormat: 'yyyy-MM-dd',
  timeFormat: 'HH:mm:ss',
  weekStartDay: 1,
  defaultAnnotationColor: '#FFEB3B',
  defaultHighlightColor: '#FFEB3B',
  defaultOpacity: 0.4,
  defaultLineWidth: 2.0
};
