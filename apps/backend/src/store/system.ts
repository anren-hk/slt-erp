import { useGlobalStore } from './store';
import {
  activeIdSelector,
  activeTabSelector,
  isActiveSelector,
  tabsSelector,
  tabConfigSelector,
  menuListSelector,
  refreshTabMapSelector,
  isRefreshSelector,
  submenuListSelector,
  homeSubmenuSelector,
  navigateSelector,
  userInfoSelector,
} from './selector';
import { usePageContext } from '@slt/base-ui';
import {
  addTabAndNavigate,
  closeActiveTab,
  closeAndRefreshPrevTab,
  closeTab,
  resetStore,
  updateTabWhenPopstate,
} from '@/store/effects';

export const useTabs = () => {
  const tabs = useGlobalStore(tabsSelector);

  return tabs;
};
export const useActiveId = () => {
  const activeId = useGlobalStore(activeIdSelector);

  return activeId;
};
export const useActiveTab = () => {
  const activeTab = useGlobalStore(activeTabSelector);

  return activeTab;
};

export const useSubmenuList = () => {
  const submenuList = useGlobalStore(submenuListSelector);

  return submenuList;
};

export const useHomeSubmenu = () => {
  const homeSubmenu = useGlobalStore(homeSubmenuSelector);

  return homeSubmenu;
};

export const useRefreshTabMap = () => {
  const refreshTabMap = useGlobalStore(refreshTabMapSelector);

  return refreshTabMap;
};

export const useIsActive = (id: TabId) => {
  const isActive = useGlobalStore((state) => isActiveSelector(state, id));

  return isActive;
};

export const useNavigate = () => {
  const navigate = useGlobalStore(navigateSelector);

  return navigate;
};

/**根据id获取tab信息 */
export const useGlobalTabConfig = () => {
  const { id } = usePageContext();
  const tab = useGlobalStore((state) => tabConfigSelector(state, id));
  return tab;
};

/**
 * 获取当前页面的 searchParams
 * @description url 上参数获取
 */
export const useTabSearchParams = () => {
  const { id } = usePageContext();
  const tab = useGlobalStore((state) => tabConfigSelector(state, id));

  const search = tab?.search;
  const searchParams = new URLSearchParams(search ?? '');

  return searchParams;
};

/**
 * 获取当前页面的 tabSearch
 * @description 参数不会在url上，可调用clear清除
 */
export const useTabSearch = () => {
  const { id } = usePageContext();
  const tab = useGlobalStore((state) => tabConfigSelector(state, id));
  const updateGlobalTabAttrById = useGlobalStore(
    (state) => state.actions.updateGlobalTabAttrById,
  );

  const clear = () => {
    if (id) {
      updateGlobalTabAttrById(id, {
        tabSearch: undefined,
      });
    }
  };

  return {
    tabSearch: tab?.tabSearch,
    clear,
  };
};

/**菜单信息 */
export const useGlobalMenuList = () => {
  const menuList = useGlobalStore(menuListSelector);
  return menuList;
};

export const useIsRefresh = (id: TabId) => {
  const isRefresh = useGlobalStore((state) => isRefreshSelector(state, id));

  return isRefresh;
};

/** 登录账号信息 */
export const useUserInfo = () => {
  const userInfo = useGlobalStore(userInfoSelector);
  return userInfo;
};

// 所有的 actions
export const useActions = () => {
  const actions = useGlobalStore((state) => state.actions);

  return {
    ...actions,
    addTabAndNavigate,
    updateTabWhenPopstate,
    closeTab,
    closeAndRefreshPrevTab,
    closeActiveTab,
    resetStore,
  };
};
