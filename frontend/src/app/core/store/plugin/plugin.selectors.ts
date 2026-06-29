import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PluginState } from './plugin.model';

export const selectPluginState = createFeatureSelector<PluginState>('plugin');

export const selectAllPlugins = createSelector(selectPluginState, s => s.plugins);
export const selectEnabledPlugins = createSelector(selectPluginState, s =>
  s.plugins.filter(p => p.status === 'ENABLED'));
export const selectLoading = createSelector(selectPluginState, s => s.loading);
export const selectError = createSelector(selectPluginState, s => s.error);
