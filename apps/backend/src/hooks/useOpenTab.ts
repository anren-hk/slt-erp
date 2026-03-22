import {
  generateUniqueKey,
  getAuthIdByPageRoute,
  getPageInfo,
  isMenuByRoute,
} from '@/router/helper';
import { useActions } from '@/store/system';
import { msgWarn, useAppContext } from '@slt/base-ui';
import { useCallback } from 'react';

export const useOpenTab = () => {
  const { addTabAndNavigate, updateTabWhenPopstate } = useActions();

  const { authIds } = useAppContext();

  /**
   * 通过 route 新增 tab
   *
   * 如果是菜单就不支持 canBack
   *
   * @param to 路由地址
   * @param options
   */
  const openTab = useCallback(
    (
      to: string,
      options?: {
        replace?: boolean;
        name?: MainTab['name'];
        search?: MainTab['search'];
        tabSearch?: MainTab['tabSearch'];
        refresh?: MainTab['refresh'];
        canBack?: boolean;
      },
    ) => {
      // 打开tab前，先校验权限
      if (authIds?.length) {
        const authId = getAuthIdByPageRoute(to) + '';
        if (!authIds.includes(authId)) {
          msgWarn('您没有访问该页面的权限，请联系管理员');
          return;
        }
      }

      const {
        replace = false,
        name,
        search,
        tabSearch,
        refresh,
        canBack = true,
      } = options ?? {};

      const tabId = generateUniqueKey(to, options?.search ?? {});
      const pageInfo = getPageInfo(to);
      const isMenu = isMenuByRoute(to);
      const pageName = name || pageInfo?.name || '404页面';
      const tab: MainTab = {
        id: tabId,
        name: pageName,
        route: to,
        search,
        tabSearch,
        refresh,
      };

      addTabAndNavigate(tab, {
        replace,
        canBack: isMenu ? false : canBack,
      });
    },
    [addTabAndNavigate, authIds],
  );

  /**
   * tab 切换
   */
  const changeTab = useCallback(
    (tab: MainTab) => {
      addTabAndNavigate(tab, {});
    },
    [addTabAndNavigate],
  );

  const updateTabsWhenPopstate = useCallback(() => {
    updateTabWhenPopstate();
  }, [updateTabWhenPopstate]);

  return {
    openTab,
    changeTab,
    updateTabsWhenPopstate,
  };
};
