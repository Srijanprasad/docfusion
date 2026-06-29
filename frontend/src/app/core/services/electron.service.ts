import { Injectable, Inject, Optional } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ElectronService {
  private _electron: any;
  private _isElectron: boolean;

  constructor(@Inject(DOCUMENT) private document: Document) {
    this._isElectron = this.checkIfElectron();
    if (this._isElectron) {
      try {
        this._electron = (window as any).require('electron');
      } catch (e) {
        console.warn('Electron is not available');
        this._isElectron = false;
      }
    }
  }

  get isElectron(): boolean {
    return this._isElectron;
  }

  private checkIfElectron(): boolean {
    const userAgent = navigator.userAgent.toLowerCase();
    return userAgent.indexOf('electron') !== -1;
  }

  get ipcRenderer(): any {
    if (!this._isElectron) return null;
    return this._electron?.ipcRenderer;
  }

  get remote(): any {
    if (!this._isElectron) return null;
    return this._electron?.remote;
  }

  get shell(): any {
    if (!this._isElectron) return null;
    return this._electron?.shell;
  }

  get clipboard(): any {
    if (!this._isElectron) return null;
    return this._electron?.clipboard;
  }

  get dialog(): any {
    if (!this._isElectron) return null;
    return this._electron?.remote?.dialog;
  }

  get store(): any {
    if (!this._isElectron) return null;
    try {
      const ElectronStore = (window as any).require('electron-store');
      return new ElectronStore({
        name: 'docfusion-config',
        cwd: `${this.getHomeDir()}/.docfusion`
      });
    } catch (e) {
      console.warn('electron-store is not available');
      return null;
    }
  }

  get app(): any {
    if (!this._isElectron) return null;
    return this._electron?.remote?.app;
  }

  getPath(name: string): string {
    if (!this._isElectron) return '';
    return this.app?.getPath(name) || '';
  }

  openFileDialog(options?: any): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this._isElectron || !this.dialog) {
        reject(new Error('Electron dialog not available'));
        return;
      }
      this.dialog.showOpenDialog({
        properties: ['openFile', 'multiSelections'],
        filters: [
          { name: 'Documents', extensions: ['pdf', 'docx', 'xlsx', 'pptx', 'txt', 'rtf', 'html', 'md', 'epub', 'cbz', 'cbr'] },
          { name: 'Images', extensions: ['jpeg', 'jpg', 'png', 'webp', 'tiff', 'tif', 'bmp', 'gif'] },
          { name: 'All Files', extensions: ['*'] }
        ],
        ...options
      }).then((result: any) => {
        if (!result.canceled && result.filePaths.length > 0) {
          resolve(result.filePaths);
        } else {
          resolve([]);
        }
      }).catch(reject);
    });
  }

  saveFileDialog(options?: any): Promise<string | null> {
    return new Promise((resolve, reject) => {
      if (!this._isElectron || !this.dialog) {
        reject(new Error('Electron dialog not available'));
        return;
      }
      this.dialog.showSaveDialog({
        ...options
      }).then((result: any) => {
        if (!result.canceled && result.filePath) {
          resolve(result.filePath);
        } else {
          resolve(null);
        }
      }).catch(reject);
    });
  }

  send(channel: string, data?: any): void {
    if (this._isElectron && this.ipcRenderer) {
      this.ipcRenderer.send(channel, data);
    }
  }

  on(channel: string, callback: (...args: any[]) => void): void {
    if (this._isElectron && this.ipcRenderer) {
      this.ipcRenderer.on(channel, (_event: any, ...args: any[]) => callback(...args));
    }
  }

  removeAllListeners(channel: string): void {
    if (this._isElectron && this.ipcRenderer) {
      this.ipcRenderer.removeAllListeners(channel);
    }
  }

  private getHomeDir(): string {
    try {
      const w = window as any;
      const env = w?.process?.env;
      return env?.['HOME'] || env?.['USERPROFILE'] || '~';
    } catch {
      return '~';
    }
  }
}
