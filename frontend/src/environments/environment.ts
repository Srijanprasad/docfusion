export const environment = {
  production: false,
  name: 'development',
  apiBaseUrl: 'http://localhost:8089/api/v1',
  wsUrl: 'ws://localhost:8089/ws',
  electron: false,
  appVersion: '1.0.0',
  defaultLanguage: 'en',
  supportedLanguages: ['en', 'fr', 'de', 'es', 'ja', 'zh', 'ar'],
  pagination: {
    defaultPageSize: 20,
    pageSizeOptions: [10, 20, 50, 100]
  },
  cache: {
    maxAge: 3600000,
    maxSize: 100
  },
  features: {
    ocr: true,
    converter: true,
    analytics: true,
    smartResume: true,
    bookmarks: true,
    annotations: true,
    plugins: false
  }
};
