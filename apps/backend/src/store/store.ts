import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import {
  createTabsStateSlice,
  createTabsActionsSlice,
} from './createTabsSlice';
import type { GlobalStore } from './type';

export const useGlobalStore = create<GlobalStore>()(
  immer((...a) => ({
    ...createTabsStateSlice(...a),

    actions: {
      ...createTabsActionsSlice(...a),
    },
  })),
);
