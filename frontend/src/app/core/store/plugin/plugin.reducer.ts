import { createReducer, on } from '@ngrx/store';
import { PluginActions } from './plugin.actions';
import { initialPluginState } from './plugin.model';
import type { PluginState } from './plugin.model';

export type { PluginState };

export const pluginReducer = createReducer(
  initialPluginState,

  on(PluginActions.loadPlugins, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(PluginActions.loadPluginsSuccess, (state, { plugins }) => ({
    ...state,
    plugins,
    loading: false
  })),

  on(PluginActions.loadPluginsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  on(PluginActions.enablePluginSuccess, (state, { plugin }) => ({
    ...state,
    plugins: state.plugins.map(p => p.id === plugin.id ? plugin : p)
  })),

  on(PluginActions.disablePluginSuccess, (state, { plugin }) => ({
    ...state,
    plugins: state.plugins.map(p => p.id === plugin.id ? plugin : p)
  })),

  on(PluginActions.uninstallPluginSuccess, (state, { id }) => ({
    ...state,
    plugins: state.plugins.filter(p => p.id !== id)
  })),

  on(PluginActions.updateConfigSuccess, (state, { plugin }) => ({
    ...state,
    plugins: state.plugins.map(p => p.id === plugin.id ? plugin : p)
  }))
);
