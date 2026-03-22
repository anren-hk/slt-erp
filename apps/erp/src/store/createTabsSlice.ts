import type { StateCreator } from 'zustand';
import 'zustand/middleware/immer';
import { notFoundPagePath } from '@/router/helper';
import type { TabsSlice } from './type';
import type { YTUploadRef } from '@slt/upload-core';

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
  modalPriority: 1,
  orderLayoutInfo: {},
  fixedRoutes: (() => {
    try {
      return JSON.parse(localStorage.getItem('mainTabs.fixedRoutes') || '[]');
    } catch {
      return [];
    }
  })(),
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

  setFixedRoutes: (routes) => {
    set((state) => {
      state.fixedRoutes = routes;
    });
  },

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

  /** 订单策略枚举数据 */
  setOrderStrategyEnumData: (info) => {
    set((state) => {
      state.orderStrategyEnumData = info;
    });
  },

  /**首页弹窗打开顺序优先级 */
  setModalPriority: (value) =>
    set((state) => {
      state.modalPriority = value;
    }),

  /** 税率管理设置 */
  setOpenTaxRate: (value) => {
    set((state) => {
      state.openTaxRate = value;
    });
  },

  /**订单页面布局配置 */
  setOrderLayoutInfo: (value) =>
    set((state) => {
      state.orderLayoutInfo = {
        ...state.orderLayoutInfo,
        ...value,
      };
    }),

  /** 更新顶部滚动提示消息 */
  setScrollMessageList: (value) => {
    set((state) => {
      state.scrollMessageList = value;
    });
  },
});

export const createGlobalMaterialStateSlice: StateCreator<
  any,
  [['zustand/immer', never]],
  [],
  Omit<any, 'actions'>
> = () => ({
  globalMaterialFolderRef: null,
  globalMaterialFileRef: null,
  globalMaterialFolderIdTypes: {},
  globalMaterialUploadInterfaceStatus: '',
  globalMaterialToken: '',
});
export const createGlobalMaterialActionsSlice: StateCreator<
  any,
  [['zustand/immer', never]],
  [],
  Omit<any, 'actions'>
> = (set) => ({
  setGlobalMaterialFolderRef: (globalMaterialFolderRef: YTUploadRef) => {
    set((state: { globalMaterialFolderRef: YTUploadRef }) => {
      state.globalMaterialFolderRef = globalMaterialFolderRef;
    });
  },
  setGlobalMaterialFileRef: (globalMaterialFileRef: YTUploadRef) => {
    set((state: { globalMaterialFileRef: YTUploadRef }) => {
      state.globalMaterialFileRef = globalMaterialFileRef;
    });
  },
  setGlobalMaterialFolderIdTypes: (name: string, data: any) => {
    set((state) => {
      state.globalMaterialFolderIdTypes[name] =
        state.globalMaterialFolderIdTypes.hasOwnProperty(name)
          ? {
              ...state.globalMaterialFolderIdTypes[name],
              ...data,
            }
          : data;
    });
  },
  setGlobalMaterialUploadInterfaceStatus: (
    globalMaterialUploadInterfaceStatus: string,
  ) => {
    set((state: { globalMaterialUploadInterfaceStatus: string }) => {
      state.globalMaterialUploadInterfaceStatus =
        globalMaterialUploadInterfaceStatus;
    });
  },
  setGlobalMaterialToken: (globalMaterialToken: string) => {
    set((state: { globalMaterialToken: string }) => {
      state.globalMaterialToken = globalMaterialToken;
    });
  },
});
