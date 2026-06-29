import { AuthService } from '../services/auth.service';
import { AuthEffects } from './auth/auth.effects';
import { DocumentEffects } from './document/document.effects';
import { ReaderEffects } from './reader/reader.effects';

export const effects = [
  AuthEffects,
  DocumentEffects,
  ReaderEffects
];
