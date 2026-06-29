export interface BookmarkFolder {
  id: string;
  userId: string;
  name: string;
  parentId?: string;
  color?: string;
  icon?: string;
  sortOrder?: number;
  children?: BookmarkFolder[];
}

export interface Bookmark {
  id: string;
  userId: string;
  documentId: string;
  folderId?: string;
  title: string;
  pageNumber: number;
  zoomLevel?: number;
  scrollPositionX?: number;
  scrollPositionY?: number;
  description?: string;
  color?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category?: string;
  tags?: string;
  emoji?: string;
  pinned: boolean;
  reminderAt?: string;
  sortOrder?: number;
  createdAt: string;
}

export interface Annotation {
  id: string;
  userId: string;
  documentId: string;
  annotationType: 'HIGHLIGHT' | 'UNDERLINE' | 'STRIKETHROUGH' | 'STICKY_NOTE'
    | 'DRAWING' | 'SHAPE' | 'COMMENT' | 'TEXT_BOX' | 'FREEHAND';
  pageNumber: number;
  xPosition?: number;
  yPosition?: number;
  width?: number;
  height?: number;
  rotation?: number;
  color?: string;
  opacity?: number;
  lineWidth?: number;
  fontSize?: number;
  fontFamily?: string;
  content?: string;
  richText?: string;
  pageSnapshotPath?: string;
  sortOrder?: number;
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingSession {
  id: string;
  userId: string;
  documentId: string;
  startedAt: string;
  endedAt?: string;
  durationSeconds?: number;
  pageStart?: number;
  pageEnd?: number;
  pagesRead?: number;
  scrollPosition?: number;
  zoomLevel?: number;
  windowWidth?: number;
  windowHeight?: number;
  theme?: string;
  readingMode?: string;
  brightness?: number;
  rotation?: number;
  sidebarOpen?: boolean;
}

export interface ReadingHistory {
  id: string;
  userId: string;
  documentId: string;
  totalReadingTime: number;
  totalSessions: number;
  pagesRead: number;
  lastPage?: number;
  lastZoom?: number;
  lastScrollX?: number;
  lastScrollY?: number;
  lastWindowWidth?: number;
  lastWindowHeight?: number;
  lastTheme?: string;
  lastReadingMode?: string;
  lastBrightness?: number;
  lastRotation?: number;
  lastSidebarOpen?: boolean;
  documentHashOnLastRead?: string;
  completed: boolean;
  firstOpenedAt?: string;
  lastOpenedAt?: string;
}

export interface SmartResumeData {
  history: ReadingHistory;
  document: {
    id: string;
    name: string;
    fileType: string;
    pageCount: number;
    sha256Hash: string;
  };
  session: ReadingSession;
  progress: number;
  timeSinceLastRead: string;
  documentChanged: boolean;
}
