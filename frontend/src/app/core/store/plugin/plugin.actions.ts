import { createActionGroup, props } from '@ngrx/store';
import { PluginInfo } from './plugin.model';

export const PluginActions = createActionGroup({
  source: 'Plugin',
  events: {
    'Load Plugins': props<any>(),
    'Load Plugins Success': props<{ plugins: PluginInfo[] }>(),
    'Load Plugins Failure': props<{ error: string }>(),
    'Enable Plugin': props<{ id: string }>(),
    'Enable Plugin Success': props<{ plugin: PluginInfo }>(),
    'Disable Plugin': props<{ id: string }>(),
    'Disable Plugin Success': props<{ plugin: PluginInfo }>(),
    'Uninstall Plugin': props<{ id: string }>(),
    'Uninstall Plugin Success': props<{ id: string }>(),
    'Update Config': props<{ id: string; config: any }>(),
    'Update Config Success': props<{ plugin: PluginInfo }>()
  }
});
