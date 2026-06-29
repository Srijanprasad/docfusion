import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly isProduction = environment.production;

  debug(message: string, ...args: any[]): void {
    if (!this.isProduction) {
      console.debug(`[DocFusion] ${message}`, ...args);
    }
  }

  info(message: string, ...args: any[]): void {
    console.info(`[DocFusion] ${message}`, ...args);
  }

  warn(message: string, ...args: any[]): void {
    console.warn(`[DocFusion] ${message}`, ...args);
  }

  error(message: string, ...args: any[]): void {
    console.error(`[DocFusion] ${message}`, ...args);
  }

  logPerformance(operation: string, durationMs: number): void {
    if (!this.isProduction) {
      console.debug(`[Performance] ${operation}: ${durationMs}ms`);
    }
  }
}
