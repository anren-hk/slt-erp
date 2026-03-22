import { noAuthMessage } from '@/constants/messageText';
import {
  formatUrlSearchToRecord,
  generateUniqueKey,
  getAuthIdByPageRoute,
  getPageInfo,
  isMenuByRoute,
} from '@/router/helper';
import { useGlobalStore } from '@/store/store';
import { useActions, useTabs } from '@/store/system';
import { BillTypePageMap } from '@/utils/bill';
import { msgWarn, useAppContext } from '@slt/base-ui';
import type { BillTypeEnum } from '@slt/utils';
import { useCallback } from 'react';

export type OpenBillDetailTabByBillType = (
  id: string,
  billType: BillTypeEnum | string,
) => void;

export const useOpenTab = () => {
  const { addTabAndNavigate, updateTabWhenPopstate } = useActions();
  const existingTabs = useTabs();

  const { authIds } = useAppContext();

  /**
   * 通过 route 新增 tab
   *
   * 如果是菜单就不支持 canBack
   *
   * @param to 路由地址
   * @param options
   */
  const openTab = useCallback<OpenTab>(
    (to, options) => {
      // 打开tab前，先校验权限
      /**ignoreAuth-某些场景不受权限控制,例：新增\编辑单据后能查看单据详情*/
      const { ignoreAuth = 'false' } = formatUrlSearchToRecord(
        options?.search ?? '',
      );
      if (authIds?.length) {
        const authId = getAuthIdByPageRoute(to) + '';
        if (!authIds.includes(authId) && ignoreAuth !== 'true') {
          msgWarn(noAuthMessage);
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
      const existing = existingTabs?.find((t) => t.id === tabId);
      const pageInfo = getPageInfo(to);
      const isMenu = isMenuByRoute(to);
      const pageName = name || pageInfo?.name || '404页面';

      let isFixTab = existing?.isFixTab ?? false;
      const fixedRoutes = useGlobalStore.getState().fixedRoutes || [];
      // fixedRoutes 存储的是 MainTab 对象
      if (fixedRoutes.some((tab) => tab.route === to)) {
        isFixTab = true;
      }

      const tab: MainTab = {
        id: tabId,
        name: pageName,
        route: to,
        search,
        tabSearch,
        refresh,
        isFixTab,
      };

      addTabAndNavigate(tab, {
        replace,
        canBack: isMenu ? false : canBack,
      });
    },
    [addTabAndNavigate, authIds, existingTabs],
  );

  /**
   * tab 切换
   */
  const changeTab = useCallback<ChangeTab>(
    (tab) => {
      addTabAndNavigate(tab, {});
    },
    [addTabAndNavigate],
  );

  const updateTabsWhenPopstate = useCallback<UpdateTabsWhenPopstate>(() => {
    updateTabWhenPopstate();
  }, [updateTabWhenPopstate]);

  const openBillDetailTabByBillType = useCallback<OpenBillDetailTabByBillType>(
    (id, billType) => {
      const route = BillTypePageMap[billType];
      if (route) {
        openTab(route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  return {
    openTab,
    changeTab,
    updateTabsWhenPopstate,
    openBillDetailTabByBillType,
  };
};
