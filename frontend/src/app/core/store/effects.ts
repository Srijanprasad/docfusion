import { AuthEffects } from './auth/auth.effects';
import { DocumentEffects } from './document/document.effects';
import { ReaderEffects } from './reader/reader.effects';
import { AnnotationEffects } from './annotation/annotation.effects';
import { HighlightEffects } from './highlight/highlight.effects';
import { CommentEffects } from './comment/comment.effects';
import { BookmarkEffects } from './bookmark/bookmark.effects';

export const effects = [
  AuthEffects,
  DocumentEffects,
  ReaderEffects,
  AnnotationEffects,
  HighlightEffects,
  CommentEffects,
  BookmarkEffects
];
