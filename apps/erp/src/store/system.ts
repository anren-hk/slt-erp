import {
  addTabAndNavigate,
  closeActiveTab,
  closeAndRefreshPrevTab,
  closeTab,
  resetStore,
  updateFormValueToLatest,
  updateTabWhenPopstate,
} from '@/store/effects';
import { usePageContext } from '@slt/base-ui';
import {
  activeIdSelector,
  activeTabSelector,
  globalMaterialFileRefSelector,
  globalMaterialFolderIdTypesSelector,
  globalMaterialFolderRefSelector,
  globalMaterialTokenSelector,
  globalMaterialUploadInterfaceStatusSelector,
  homeSubmenuSelector,
  isActiveSelector,
  isRefreshSelector,
  menuListSelector,
  modalPrioritySelector,
  navigateSelector,
  orderStrategyEnumDataSelector,
  refreshTabMapSelector,
  submenuListSelector,
  tabConfigSelector,
  tabsSelector,
  openTaxRateSelector,
  userInfoSelector,
  orderLayoutInfoSelector,
  scrollMessageListSelector,
} from './selector';
import { useGlobalStore } from './store';
import type { CommonRecord } from '@slt/base-utils';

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
export const useTabSearch = <T extends CommonRecord>() => {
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
    tabSearch: tab?.tabSearch as T,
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

/** 订单策略枚举数据 */
export const useOrderStrategyEnumData = () => {
  const orderStrategyEnumData = useGlobalStore(orderStrategyEnumDataSelector);
  return orderStrategyEnumData;
};

/** 首页弹窗顺序优先级*/
export const useModalPriority = () => {
  const modalPriority = useGlobalStore(modalPrioritySelector);
  return modalPriority;
};

/** 税率管理启用状态 */
export const useOpenTaxRate = () => {
  const openTaxRate = useGlobalStore(openTaxRateSelector);
  return openTaxRate;
};

/** 订单页面布局配置信息*/
export const useOrderLayoutInfo = () => {
  const orderLayoutInfo = useGlobalStore(orderLayoutInfoSelector);
  return orderLayoutInfo;
};

/** 顶部滚动提示消息 */
export const useScrollMessageList = () => {
  const list = useGlobalStore(scrollMessageListSelector);
  return list;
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
    updateFormValueToLatest,
  };
};

export const useGlobalMaterialFolderRef = () => {
  const globalMaterialFolderRefData = useGlobalStore(
    globalMaterialFolderRefSelector as any,
  );
  return globalMaterialFolderRefData;
};

export const useGlobalMaterialFileRef = () => {
  const globalMaterialFileRefData = useGlobalStore(
    globalMaterialFileRefSelector as any,
  );
  return globalMaterialFileRefData;
};

export const useGlobalMaterialUploadInterfaceStatus = () => {
  const globalMaterialUploadInterfaceStatus = useGlobalStore(
    globalMaterialUploadInterfaceStatusSelector as any,
  );
  return globalMaterialUploadInterfaceStatus;
};

export const useGlobalMaterialToken = () => {
  const globalMaterialToken = useGlobalStore(
    globalMaterialTokenSelector as any,
  );
  return globalMaterialToken;
};

export const useGlobalMaterialFolderIdTypes = () => {
  const globalMaterialFolderIdTypes = useGlobalStore(
    globalMaterialFolderIdTypesSelector as any,
  );
  return globalMaterialFolderIdTypes;
};
