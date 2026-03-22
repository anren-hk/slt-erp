import type { StateCreator } from 'zustand';
import 'zustand/middleware/immer';
import { notFoundPagePath } from '@/router/helper';
import type { TabsSlice } from './type';

export const createTabsStateSlice: StateCreator<
  TabsSlice,
  [['zustand/immer', never]],
  [],
  Omit<TabsSlice, 'actions'>
> = () => ({
  activeId: '',
  refreshTabMap: {},
  tabs: [],
  menuList: [],
});

export const createTabsActionsSlice: StateCreator<
  TabsSlice,
  [['zustand/immer', never]],
  [],
  TabsSlice['actions']
> = (set) => ({
  setActiveId: (id) =>
    set((state) => {
      state.activeId = id;
    }),

  setRefreshTabMap: (id, data) => {
    set((state) => {
      state.refreshTabMap[id] = {
        ...state.refreshTabMap[id],
        ...data,
      };
    });
  },

  setTabs: (tabs) => {
    set((state) => {
      state.tabs = tabs;
    });
  },

  addTab: (tab, options) => {
    set((state) => {
      const { replace, canBack } = options || {};

      state.tabs = state.tabs.filter((t) => t.route !== notFoundPagePath);

      if (canBack) {
        // 处理返回逻辑
        const isSelf = state.activeId === tab.id;
        const curTab = state.tabs.find((t) => t.id === state.activeId);

        if (curTab) {
          if (isSelf) {
            tab.prevTab = curTab.prevTab;
          } else {
            tab.prevTab = curTab;
          }
        }
      }

      if (state.tabs.find((t) => t.id === tab.id)) {
        // update tab
        const index = state.tabs.findIndex((t) => t.id === tab.id);
        state.tabs[index] = tab;
      } else {
        // add tab
        if (replace) {
          // 需要删除当前 activeId 对应的 tab
          state.tabs = state.tabs.filter((t) => t.id !== state.activeId);
        }

        state.tabs.push(tab);
      }

      state.activeId = tab.id;
    });
  },

  setNavigate: (fn) => {
    set((state) => {
      state.navigate = fn;
    });
  },

  /**关闭tab */
  closeGlobalTab: (tab) => {
    set((state) => {
      const newTabs = state.tabs.filter((item) => item.id !== tab.id);
      state.tabs = newTabs;
    });
  },

  updateGlobalTabAttrById: (id, data) => {
    set((state) => {
      const newTabs = state.tabs.map((item) => {
        if (item.id === id) {
          return { ...item, ...data };
        }
        return item;
      });

      state.tabs = newTabs;
    });
  },

  /**更新当前激活tab信息 */
  updateGlobalActiveTabAttr: (data) => {
    set((state) => {
      const newTabs = state.tabs.map((item) => {
        if (item.id === state.activeId) {
          return { ...item, ...data };
        }
        return item;
      });
      state.tabs = newTabs;
    });
  },
  /**菜单信息 */
  setGlobalMenuList: (list) => {
    set((state) => {
      state.menuList = list;
    });
  },

  /** 登录用户信息 */
  setUserInfo: (info) => {
    set((state) => {
      state.userInfo = info;
    });
  },
});
