import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  createTabsStateSlice,
  createTabsActionsSlice,
  createGlobalMaterialStateSlice,
  createGlobalMaterialActionsSlice,
} from './createTabsSlice';
import type { GlobalStore } from './type';

import { createPollingSlice } from './createPollingSlice';

const createStore = () => {
  return create<GlobalStore>()(
    persist(
      immer((...a) => ({
        ...createTabsStateSlice(...a),
        ...createGlobalMaterialStateSlice(...a),
        ...createPollingSlice(...a),
        actions: {
          ...createTabsActionsSlice(...a),
          ...createGlobalMaterialActionsSlice(...a),
          ...createPollingSlice(...a).actions,
        },
      })),
      {
        name: 'slt-global-polling',
        storage: createJSONStorage(() => localStorage),
        partialize: (state: GlobalStore) => ({
          pollingTasks: state.pollingTasks,
        }),
        onRehydrateStorage: () => {
          return (state) => {
            if (state) {
              if (!Array.isArray(state.pollingTasks)) {
                state.pollingTasks = [];
              }

              state.pollingTasks = state?.pollingTasks?.filter(
                (task) => task?.status === 'polling',
              );
            }
          };
        },
      },
    ),
  );
};

declare global {
  interface Window {
    __DEV_GLOBAL_STORE__?: ReturnType<typeof createStore>;
  }
}

let store: ReturnType<typeof createStore>;
if (import.meta.env.DEV) {
  // 开发环境：使用全局变量支持 HMR
  if (!window.__DEV_GLOBAL_STORE__) {
    window.__DEV_GLOBAL_STORE__ = createStore();
    console.log('[Store] Created new store instance');
  }

  store = window.__DEV_GLOBAL_STORE__;
} else {
  // 生产环境：直接创建
  store = createStore();
}

export const useGlobalStore = store;
