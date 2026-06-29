export interface AnalyticsEvent {
  id?: string;
  userId?: string;
  eventType: string;
  eventData?: Record<string, any>;
  source?: string;
  deviceInfo?: string;
  sessionId?: string;
  createdAt?: string;
}

export interface ReadingStats {
  totalReadingTime: number;
  totalPagesRead: number;
  totalDocumentsRead: number;
  totalDocumentsCompleted: number;
  averageSessionDuration: number;
  averagePagesPerSession: number;
  currentStreak: number;
  longestStreak: number;
  dailyStats: DailyStat[];
  weeklyStats: WeeklyStat[];
  monthlyStats: MonthlyStat[];
}

export interface DailyStat {
  date: string;
  readingTime: number;
  pagesRead: number;
  documentsOpened: number;
}

export interface WeeklyStat {
  weekStart: string;
  readingTime: number;
  pagesRead: number;
  documentsOpened: number;
}

export interface MonthlyStat {
  month: string;
  readingTime: number;
  pagesRead: number;
  documentsOpened: number;
}

export interface ReadingHeatmap {
  year: number;
  data: { date: string; count: number }[];
}
