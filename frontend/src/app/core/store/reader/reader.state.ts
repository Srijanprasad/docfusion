export interface ReaderState {
  documentId: string | null;
  filePath: string | null;
  fileName: string | null;
  totalPages: number;

  currentPage: number;
  zoom: number;
  rotation: number;
  viewMode: ViewMode;
  readingMode: ReadingMode;

  sidebarOpen: boolean;
  sidebarTab: SidebarTab;
  sidebarWidth: number;

  fullscreen: boolean;
  darkMode: boolean;
  sepiaMode: boolean;
  highContrast: boolean;
  nightMode: boolean;
  customBackground: string | null;
  customPageColor: string | null;

  session: ReadingSession | null;
  smartResumeData: SmartResumeData | null;
  showResumeDialog: boolean;

  pageImages: Record<number, string>;
  thumbnails: Record<number, string>;
  pageDimensions: Record<number, { width: number; height: number }>;
  loadingPages: Set<number>;

  searchQuery: string;
  searchResults: SearchResults | null;
  searchOpen: boolean;
  searchCurrentMatch: number;
  searchTotalResults: number;

  activeTool: AnnotationTool | null;
  activeColor: string;
  activeOpacity: number;
  activeLineWidth: number;
  activeFontSize: number;
  activeFontFamily: string;

  annotations: Annotation[];
  currentPageAnnotations: Annotation[];
  selectedAnnotation: Annotation | null;

  highlights: Highlight[];
  currentPageHighlights: Highlight[];

  bookmarks: Bookmark[];

  comments: Comment[];

  drawings: Drawing[];

  printDialogOpen: boolean;

  loading: boolean;
  error: string | null;

  canUndo: boolean;
  canRedo: boolean;

  formFields: FormField[];

  scrollPosition: { x: number; y: number };
  windowSize: { width: number; height: number };
}

export type ViewMode = 'single' | 'continuous' | 'facing' | 'cover-facing';
export type ReadingMode = 'normal' | 'dark' | 'sepia' | 'high-contrast' | 'night' | 'custom';
export type SidebarTab = 'thumbnails' | 'bookmarks' | 'annotations' | 'comments' | 'search' | 'outline' | 'attachments' | 'layers';
export type AnnotationTool = 'select' | 'hand' | 'highlight' | 'underline' | 'strikethrough' | 'squiggly' | 'arrow' | 'rectangle' | 'circle' | 'polygon' | 'cloud' | 'freeText' | 'stickyNote' | 'stamp' | 'pencil' | 'brush' | 'marker' | 'pen' | 'eraser' | 'freehand' | 'line' | 'ellipse';

export interface SearchResults {
  totalResults: number;
  results: SearchMatch[];
}

export interface SearchMatch {
  pageNumber: number;
  matchIndex: number;
  context: string;
  startIndex: number;
  endIndex: number;
  bounds: { x: number; y: number; width: number; height: number }[];
}

export interface ReadingSession {
  id: string;
  documentId: string;
  startedAt: string;
  pageStart: number;
}

export interface SmartResumeData {
  documentId: string;
  lastPage: number;
  lastReadAt: string;
  zoom: number;
  theme: string;
  sidebarOpen: boolean;
  sidebarTab: string;
  scrollPosition: { x: number; y: number };
  windowSize: { width: number; height: number };
  readingMode: string;
}

export interface Annotation {
  id: string;
  documentId: string;
  pageNumber: number;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  opacity: number;
  lineWidth: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  locked: boolean;
}

export interface Highlight {
  id: string;
  documentId: string;
  pageNumber: number;
  color: string;
  opacity: number;
  quads: { x: number; y: number; width: number; height: number }[];
  content: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  documentId: string;
  pageNumber: number;
  title: string;
  color: string;
  favorite: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  documentId: string;
  pageNumber: number;
  annotationId: string;
  author: string;
  content: string;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Drawing {
  id: string;
  documentId: string;
  pageNumber: number;
  tool: string;
  path: { x: number; y: number }[];
  color: string;
  opacity: number;
  lineWidth: number;
  fillColor: string;
  createdAt: string;
}

export interface FormField {
  id: string;
  documentId: string;
  pageNumber: number;
  type: string;
  name: string;
  value: string;
  defaultValue: string;
  x: number;
  y: number;
  width: number;
  height: number;
  required: boolean;
  readOnly: boolean;
}

export const initialReaderState: ReaderState = {
  documentId: null,
  filePath: null,
  fileName: null,
  totalPages: 0,

  currentPage: 1,
  zoom: 1,
  rotation: 0,
  viewMode: 'single',
  readingMode: 'normal',

  sidebarOpen: true,
  sidebarTab: 'thumbnails',
  sidebarWidth: 280,

  fullscreen: false,
  darkMode: false,
  sepiaMode: false,
  highContrast: false,
  nightMode: false,
  customBackground: null,
  customPageColor: null,

  session: null,
  smartResumeData: null,
  showResumeDialog: false,

  pageImages: {},
  thumbnails: {},
  pageDimensions: {},
  loadingPages: new Set(),

  searchQuery: '',
  searchResults: null,
  searchOpen: false,
  searchCurrentMatch: 0,
  searchTotalResults: 0,

  activeTool: null,
  activeColor: '#ffeb3b',
  activeOpacity: 0.5,
  activeLineWidth: 2,
  activeFontSize: 14,
  activeFontFamily: 'Helvetica',

  annotations: [],
  currentPageAnnotations: [],
  selectedAnnotation: null,

  highlights: [],
  currentPageHighlights: [],

  bookmarks: [],

  comments: [],

  drawings: [],

  printDialogOpen: false,

  loading: false,
  error: null,

  canUndo: false,
  canRedo: false,

  formFields: [],

  scrollPosition: { x: 0, y: 0 },
  windowSize: { width: 0, height: 0 },
};
