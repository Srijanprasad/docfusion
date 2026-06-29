import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AppSettings, DEFAULT_SETTINGS } from '../models/settings.model';
import { environment } from '../../../environments/environment';
import { ElectronService } from './electron.service';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/settings`;
  private settingsSubject = new BehaviorSubject<AppSettings>(DEFAULT_SETTINGS);
  settings$ = this.settingsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private electronService: ElectronService
  ) {
    this.loadSettings();
    this.syncFromBackend();
  }

  get settings(): AppSettings {
    return this.settingsSubject.value;
  }

  get<K extends keyof AppSettings>(key: K): AppSettings[K] {
    return this.settingsSubject.value[key];
  }

  update(partial: Partial<AppSettings>): void {
    const current = this.settingsSubject.value;
    const updated = { ...current, ...partial };
    this.settingsSubject.next(updated);
    this.saveSettings(updated);
    this.http.patch(this.apiUrl, partial).subscribe({
      error: (err) => console.error('Failed to sync settings to backend:', err)
    });
  }

  reset(): void {
    this.settingsSubject.next(DEFAULT_SETTINGS);
    this.saveSettings(DEFAULT_SETTINGS);
    this.http.post(`${this.apiUrl}/reset`, {}).subscribe({
      error: (err) => console.error('Failed to reset settings on backend:', err)
    });
  }

  fetchFromBackend(): Observable<AppSettings> {
    return this.http.get<AppSettings>(this.apiUrl).pipe(
      tap((backendSettings) => {
        const merged = { ...DEFAULT_SETTINGS, ...backendSettings };
        this.settingsSubject.next(merged);
        this.saveSettings(merged);
      })
    );
  }

  private syncFromBackend(): void {
    this.fetchFromBackend().subscribe({
      error: () => console.warn('Using local settings (backend unavailable)')
    });
  }

  private loadSettings(): void {
    try {
      let saved: AppSettings | null = null;
      if (environment.electron && this.electronService.isElectron) {
        saved = this.electronService.store.get('settings') as AppSettings;
      } else {
        const savedStr = localStorage.getItem('df_settings');
        saved = savedStr ? JSON.parse(savedStr) : null;
      }
      if (saved) {
        this.settingsSubject.next({ ...DEFAULT_SETTINGS, ...saved });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  private saveSettings(settings: AppSettings): void {
    try {
      if (environment.electron && this.electronService.isElectron) {
        this.electronService.store.set('settings', settings);
      } else {
        localStorage.setItem('df_settings', JSON.stringify(settings));
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }
}
