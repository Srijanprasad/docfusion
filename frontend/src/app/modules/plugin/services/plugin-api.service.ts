import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PluginInfo } from '../../../core/store/plugin/plugin.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PluginApiService {
  private readonly apiUrl = `${environment.apiBaseUrl}/plugins`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PluginInfo[]> {
    return this.http.get<PluginInfo[]>(this.apiUrl);
  }

  getEnabled(): Observable<PluginInfo[]> {
    return this.http.get<PluginInfo[]>(`${this.apiUrl}/enabled`);
  }

  get(id: string): Observable<PluginInfo> {
    return this.http.get<PluginInfo>(`${this.apiUrl}/${id}`);
  }

  install(request: InstallPluginRequest): Observable<PluginInfo> {
    return this.http.post<PluginInfo>(this.apiUrl, request);
  }

  enable(id: string): Observable<PluginInfo> {
    return this.http.post<PluginInfo>(`${this.apiUrl}/${id}/enable`, {});
  }

  disable(id: string): Observable<PluginInfo> {
    return this.http.post<PluginInfo>(`${this.apiUrl}/${id}/disable`, {});
  }

  uninstall(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getConfig(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/config`);
  }

  updateConfig(id: string, config: any): Observable<PluginInfo> {
    return this.http.put<PluginInfo>(`${this.apiUrl}/${id}/config`, config);
  }

  scan(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/scan`, {});
  }

  getActive(): Observable<Record<string, string>> {
    return this.http.get<Record<string, string>>(`${this.apiUrl}/active`);
  }
}

export interface InstallPluginRequest {
  name: string;
  version: string;
  description?: string;
  author?: string;
  jarPath: string;
  entryPoint: string;
  permissions?: string;
  configSchema?: string;
}
