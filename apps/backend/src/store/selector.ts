import { createSelector, weakMapMemoize } from 'reselect';
import { ArrayFlat } from '@/utils/menuList';
import type { GlobalStore } from './type';
import type { MenuItemDTO } from '@slt/services';

export const tabsSelector = (state: GlobalStore) => state.tabs;
export const activeIdSelector = (state: GlobalStore) => state.activeId;
export const menuListSelector = (state: GlobalStore) => state.menuList;
export const refreshTabMapSelector = (state: GlobalStore) =>
  state.refreshTabMap;
export const navigateSelector = (state: GlobalStore) => state.navigate;
export const userInfoSelector = (state: GlobalStore) => state.userInfo;

/** @name 拍平后的菜单数据 */
export const submenuListSelector = createSelector(
  [menuListSelector],
  (menuList) => {
    return ArrayFlat(menuList) as unknown as MenuItemDTO[];
  },
);

/** @name 首页Menu */
export const homeSubmenuSelector = createSelector(
  [menuListSelector],
  (menuList) => {
    return (menuList[0] ?? {}) as MenuItemDTO;
  },
);

/** @name 激活tab信息 */
export const activeTabSelector = createSelector(
  [tabsSelector, activeIdSelector],
  (tabs, activeId) => {
    return tabs.find((tab) => tab.id === activeId) ?? null;
  },
);

/** @name 当前tab是否是active状态 */
export const isActiveSelector = createSelector(
  [activeIdSelector, (_, tabId: TabId) => tabId],
  (activeId, tabId) => activeId === tabId,
  {
    memoize: weakMapMemoize,
    argsMemoize: weakMapMemoize,
  },
);

/** @name 根据id获取对应tab信息 */
export const tabConfigSelector = createSelector(
  [tabsSelector, (_, tabId: string | number | undefined) => tabId],
  (tabs, tabId) => {
    return tabs.find((tab) => tab.id === tabId);
  },
  {
    memoize: weakMapMemoize,
    argsMemoize: weakMapMemoize,
  },
);

export const isRefreshSelector = createSelector(
  [refreshTabMapSelector, (_, tabId: TabId) => tabId],
  (refreshTabMap, tabId: TabId) => {
    const data = Object.values(refreshTabMap[tabId] ?? {});

    return data.some((item) => item);
  },
  {
    memoize: weakMapMemoize,
    argsMemoize: weakMapMemoize,
  },
);
