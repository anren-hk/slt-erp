import {
  formatUrlSearchToRecord,
  generateUniqueKey,
  getPageInfo,
  getPageInfoByPathname,
  getTabByUrl,
} from '@/router/helper';
import { useGlobalStore } from '@/store/store';
import { ArrayFlat } from '@/utils/menuList';
import {
  formManagementStore,
  unsavedChangesDiscardConfirm,
} from '@slt/base-ui';

/**
 * 带有额外逻辑的 store hooks
 */

export const addTabAndNavigate = (
  tab: MainTab,
  options?: { replace?: boolean; canBack?: boolean },
) => {
  const state = useGlobalStore.getState();

  const replace = options?.replace || state.activeId === tab.id;

  // 增加 tab
  state.actions.addTab(tab, options);
  // 修改 url
  state.navigate?.(tab.route, {
    search: tab.search,
    replace,
  });
};

/**
 * 浏览器前进/后退时更新tab
 * 不需要修改 url
 */
export const updateTabWhenPopstate = () => {
  const { pathname, search } = location;
  const state = useGlobalStore.getState();

  /** location 的 search 会自带 ? */
  const tab = getTabByUrl(state.tabs, `${pathname}${search}`);

  if (tab?.id) {
    /**
     * 能找到 tab，说明是当前路由存在 tabs 中
     * 更新 activeId
     * 不需要更新路由，因为是从路由往 tab 映射
     */
    state.actions.setActiveId(tab.id);
    return;
  }

  const pageInfo = getPageInfoByPathname(pathname);

  if (pageInfo) {
    let isFixTab = false;
    const fixedRoutes = state.fixedRoutes || [];
    // fixedRoutes 存储的是 MainTab 对象
    if (fixedRoutes.some((tab) => tab.route === pageInfo.route)) {
      isFixTab = true;
    }

    const newTab = {
      id: generateUniqueKey(pageInfo.route, search),
      name: pageInfo.name || '',
      route: pageInfo.route,
      search: formatUrlSearchToRecord(search),
      isFixTab,
    };

    state.actions.addTab(newTab, {});
  }
};

/** 关闭 tab */
export const closeTab = async (tab: MainTab) => {
  let nextTab: MainTab | undefined;
  const result = await unsavedChangesDiscardConfirm(tab.id);

  if (!result) {
    return;
  }

  const { beforeClose } = tab;
  if (beforeClose) {
    // 判断当前页面是否可关闭
    const canBeClosed = await beforeClose();
    if (!canBeClosed) {
      return;
    }
  }

  const state = useGlobalStore.getState();
  const { activeId, menuList, tabs } = state;
  const isLastTab = tabs.length === 1;
  const subMenuList = ArrayFlat(menuList);
  const homeSubmenu = subMenuList[0];

  if (activeId === tab.id) {
    //如果关闭当前激活tab
    const tabIdx = tabs.findIndex((item) => item.id === activeId);
    // 删除 tab 前一个 tab
    nextTab = tabs[tabIdx - 1];
    if (!tabIdx) {
      // 删除前无其他 tab
      nextTab = tabs[tabIdx + 1];
    }

    if (tab.prevTab) {
      // prevTab 是否在 tabs 中
      const isExist = tabs.some((item) => item.id === tab.prevTab?.id);
      if (isExist) {
        nextTab = tab.prevTab;
      }
    }
  }

  useGlobalStore.setState((state) => {
    // 删除 tab
    state.tabs = state.tabs.filter((item) => item.id !== tab.id);
    if (nextTab) {
      state.activeId = nextTab.id;
    }
  });

  if (nextTab) {
    state.navigate?.(nextTab.route, { search: nextTab.search });
  }

  if (isLastTab) {
    const route = homeSubmenu?.pagePath ?? '';
    const tabId = generateUniqueKey(route, {});
    const pageInfo = getPageInfo(route);
    const name = homeSubmenu?.menuName ?? pageInfo?.name ?? '';
    const tab: MainTab = {
      id: tabId,
      name,
      route,
    };
    state.actions.addTab(tab);

    state.navigate?.(route, {});
  }
};

/** 关闭当前激活的 tab */
export const closeActiveTab = () => {
  const state = useGlobalStore.getState();
  const tab = state.tabs.find((item) => item.id === state.activeId);

  if (tab) {
    closeTab(tab);
  }
};

/**
 * 关闭当前激活 tab，并刷新上一个 tab
 */
export const closeAndRefreshPrevTab = () => {
  let nextTab: MainTab | undefined;

  const state = useGlobalStore.getState();

  const { activeId, menuList, tabs } = state;
  const isLastTab = tabs.length === 1;
  const subMenuList = ArrayFlat(menuList);
  const homeSubmenu = subMenuList[0];

  formManagementStore.setState((state) => {
    delete state.pages[activeId];
  });

  const activeTab = tabs.find((tab) => tab.id === activeId);
  if (activeTab?.prevTab) {
    // prevTab 是否在 tabs 中
    const isExist = tabs.some((item) => item.id === activeTab.prevTab?.id);
    if (isExist) {
      nextTab = activeTab.prevTab;
    }
  }

  useGlobalStore.setState((state) => {
    // 删除 tab
    state.tabs = state.tabs.filter((item) => item.id !== activeId);
    if (nextTab) {
      // 在 tab 中
      state.activeId = nextTab.id;
      const target = state.tabs.find((item) => item.id === nextTab.id);

      if (target) {
        target.refresh = true;
      }
    }
  });

  if (nextTab) {
    state.navigate?.(nextTab.route, { search: nextTab.search });
  }

  if (isLastTab) {
    const route = homeSubmenu?.pagePath ?? '';
    const tabId = generateUniqueKey(route, {});
    const pageInfo = getPageInfo(route);
    const name = homeSubmenu?.menuName ?? pageInfo?.name ?? '';
    const tab: MainTab = {
      id: tabId,
      name,
      route,
    };
    state.actions.addTab(tab);

    state.navigate?.(route, {});
  }
};

/**
 * 更新当前激活的 tab 的表单的值为最新值
 */
export const updateFormValueToLatest = () => {
  const state = useGlobalStore.getState();
  const activeTab = state.tabs.find((tab) => tab.id === state.activeId);

  if (activeTab) {
    formManagementStore
      .getState()
      .actions.setFormValueToLatestByPage(activeTab.id);
  }
};

/**
 * 重置 store
 */
export const resetStore = () => {
  useGlobalStore.setState((state) => {
    state.tabs = [];
    state.activeId = '';
    state.refreshTabMap = {};
    state.menuList = [];
    state.userInfo = undefined;
    state.orderStrategyEnumData = undefined;
    state.modalPriority = 1;
    state.openTaxRate = undefined;
    state.fixedRoutes = [];
  });
};
