import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  darkMode$ = this.darkModeSubject.asObservable();

  private currentThemeSubject = new BehaviorSubject<'light' | 'dark'>('light');
  currentTheme$ = this.currentThemeSubject.asObservable();

  constructor(private settingsService: SettingsService) {
    this.initializeTheme();
  }

  get isDarkMode(): boolean {
    return this.darkModeSubject.value;
  }

  toggleTheme(): void {
    this.setTheme(this.isDarkMode ? 'light' : 'dark');
  }

  setTheme(theme: 'light' | 'dark' | 'system'): void {
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.applyTheme(prefersDark ? 'dark' : 'light');
      this.settingsService.update({ theme: 'system' });
    } else {
      this.applyTheme(theme);
      this.settingsService.update({ theme });
    }
  }

  private initializeTheme(): void {
    const savedTheme = this.settingsService.get('theme');
    this.setTheme(savedTheme);

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (this.settingsService.get('theme') === 'system') {
        this.applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    const isDark = theme === 'dark';
    this.darkModeSubject.next(isDark);
    this.currentThemeSubject.next(theme);

    document.documentElement.classList.toggle('dark-theme', isDark);
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('dark-theme', isDark);
  }
}
