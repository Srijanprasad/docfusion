export interface PluginInfo {
  id: string;
  name: string;
  version: string;
  description: string | null;
  author: string | null;
  entryPoint: string | null;
  status: 'INSTALLED' | 'ENABLED' | 'DISABLED' | 'ERROR' | 'UNINSTALLED';
  permissions: string | null;
  configSchema: string | null;
  configuration: string | null;
  jarPath: string | null;
  icon: string | null;
  homepage: string | null;
  errorMessage: string | null;
  installedAt: string;
  updatedAt: string | null;
  enabledAt: string | null;
}

export const initialPluginState: PluginState = {
  plugins: [],
  loading: false,
  error: null
};

export interface PluginState {
  plugins: PluginInfo[];
  loading: boolean;
  error: string | null;
}
