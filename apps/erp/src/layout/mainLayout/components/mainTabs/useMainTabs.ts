import {
  useActions,
  useActiveId,
  useHomeSubmenu,
  useTabs,
  useUserInfo,
} from '@/store/system';
import { useGlobalStore } from '@/store/store';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { RightMenuKeys } from '../../types';
import { awaitTime } from '@/utils/common';
import { unsavedChangesDiscardConfirm } from '@slt/base-ui';
import { msgWarn, msgSuccess } from '@slt/base-ui';
import { net } from '@slt/net';
import { getFormComponent, saveFormComponent } from '@slt/services';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useAppContext } from '@slt/base-ui';
import { getAuthIdByPageRoute } from '@/router/helper';
import { noAuthMessage } from '@/constants/messageText';

export const useMainTabs = () => {
  const tabs = useTabs();
  const activeId = useActiveId();
  const { changeTab, openTab } = useOpenTab();
  const {
    setTabs,
    setRefreshTabMap,
    closeTab,
    updateGlobalTabAttrById,
    setFixedRoutes,
  } = useActions();
  const homeSubmenu = useHomeSubmenu();
  const userInfo = useUserInfo();
  const isLastAndHome =
    tabs.length === 1 && homeSubmenu.pagePath === tabs[0]?.route;
  const { authIds } = useAppContext();

  /**切换tab */
  const onChange = (key: string) => {
    const menu = tabs.find((item) => item.id === key);

    if (menu) {
      // 固定标签点击时，主动校验页面权限
      if (menu.isFixTab && authIds?.length) {
        const authId = getAuthIdByPageRoute(menu.route) + '';
        const ignoreAuth = (menu.search as unknown as any)?.ignoreAuth;
        if (!authIds.includes(authId) && ignoreAuth !== 'true') {
          msgWarn(noAuthMessage);
          return;
        }
      }

      changeTab(menu);
    }
  };

  /**关闭tab */
  const onCloseTab = async (tab: MainTab) => {
    closeTab(tab);
  };

  /** 关闭当前tab */
  const onCloseCurrentTab = () => {
    const currentTabConfig = tabs.find((ele) => ele.id === activeId);
    onCloseTab(currentTabConfig as MainTab);
  };

  /**刷新tab */
  const onRefreshTab = async (tab: MainTab) => {
    // 切换到当前的 tab
    changeTab(tab);

    const result = await unsavedChangesDiscardConfirm(tab.id);
    if (result) {
      // 刷新页面
      setRefreshTabMap(tab.id, { refresh: true });
      await awaitTime();
      setRefreshTabMap(tab.id, { refresh: false });
    }
  };

  /**固定/取消固定tab */
  const onFixTab = async (tab: MainTab) => {
    const currentLocked = tabs.filter((t) => t.isFixTab);

    // 限制最多固定10个
    if (!tab.isFixTab && currentLocked.length >= 10) {
      msgWarn('最多支持固定10个导航标签');
      return;
    }

    // 本地状态更新
    updateGlobalTabAttrById(tab.id, { isFixTab: !tab.isFixTab });

    // 更新本地缓存，用于刷新和重新打开时的快速恢复
    try {
      const newIsFix = !tab.isFixTab;
      const newTabs = tabs.map((t) =>
        t.id === tab.id ? { ...t, isFixTab: newIsFix } : t,
      );
      const fixedRoutes = newTabs.filter((t) => t.isFixTab);
      setFixedRoutes(fixedRoutes);
    } catch (e) {}

    // 持久化到后端（账号级）
    const uid = userInfo?.userId;
    if (uid) {
      try {
        const lockedTabs = tabs
          .map((t) => (t.id === tab.id ? { ...t, isFixTab: !tab.isFixTab } : t))
          .filter((t) => t.isFixTab)
          .map((t) => ({
            id: t.id,
            name: t.name,
            route: t.route,
            search: t.search,
          }));

        await net.fetch(
          saveFormComponent({
            id: `mainTabs-locked`,
            type: 'tabs',
            data: JSON.stringify(lockedTabs),
          }),
        );
        msgSuccess(tab.isFixTab ? '已解除固定' : '已固定当前页');
      } catch (e) {
        // 失败不影响本地切换体验
      }
    }
  };

  /**关闭其他/右侧 */
  const closeMultipleTabs = async (type: 'other' | 'right', tab: MainTab) => {
    let newTabs = [];
    let closePageIds: (string | number)[] = [];

    if (type === 'other') {
      newTabs = tabs.filter((item) => item.id === tab.id);
      closePageIds = tabs
        .filter((item) => item.id !== tab.id)
        .map((item) => item.id);
    } else {
      const tabIdx = tabs.findIndex((item) => item.id === tab.id);
      newTabs = tabs.filter((_, idx) => idx <= tabIdx);
      closePageIds = tabs
        .filter((_, idx) => idx > tabIdx)
        .map((item) => item.id);
    }

    const result = await unsavedChangesDiscardConfirm(closePageIds);

    if (result) {
      //如果当前激活的tab被关闭
      if (!~newTabs.findIndex((item) => item.id === activeId)) {
        changeTab(tab);
      }

      setTabs(newTabs);
    }
  };

  const handleMenuClick = (tab: MainTab, e: any) => {
    const { key, domEvent }: { key: RightMenuKeys; domEvent: any } = e;
    domEvent.preventDefault();
    domEvent.stopPropagation();
    menuClickHandlers[key](tab);
  };

  const menuClickHandlers = {
    refresh: (tab: MainTab) => onRefreshTab(tab),
    fixTab: (tab: MainTab) => onFixTab(tab),
    close: (tab: MainTab) => onCloseTab(tab),
    closeOthers: (tab: MainTab) => closeMultipleTabs('other', tab),
    closeRight: (tab: MainTab) => closeMultipleTabs('right', tab),
    closeAll: async (tab: MainTab) => {
      // 关闭全部标签，回到首页
      const closePageIds = tabs.map((t) => t.id);
      const result = await unsavedChangesDiscardConfirm(closePageIds);
      if (result) {
        setTabs([]);
        // 返回首页
        openTab(homeSubmenu.pagePath);
      }
    },
  };

  /** tabs 拖拽排序 */
  const onTabsDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!active?.id || !over?.id || active.id === over.id) {
      return;
    }

    const activeIndex = tabs.findIndex((t) => t.id === active.id);
    const overIndex = tabs.findIndex((t) => t.id === over.id);
    if (activeIndex === -1 || overIndex === -1) {
      return;
    }

    const newTabs = arrayMove(tabs, activeIndex, overIndex);
    setTabs(newTabs);

    // 更新本地缓存
    try {
      const fixedRoutes = newTabs.filter((t) => t.isFixTab);
      setFixedRoutes(fixedRoutes);
    } catch (e) {}

    // 拖拽后，固定标签的顺序需要全量保存到后端
    const uid = userInfo?.userId;
    if (uid) {
      const lockedTabs = newTabs
        .filter((t) => t.isFixTab)
        .map((t) => ({
          id: t.id,
          name: t.name,
          route: t.route,
          search: t.search,
        }));

      try {
        await net.fetch(
          saveFormComponent({
            id: `mainTabs-locked`,
            type: 'tabs',
            data: JSON.stringify(lockedTabs),
          }),
        );
      } catch (err) {
        // 忽略保存失败，不影响排序体验
      }
    }
  };

  return {
    activeId,
    tabs,
    isLastAndHome,
    onChange,
    onCloseTab,
    handleMenuClick,
    onCloseCurrentTab,
    onTabsDragEnd,
  };
};
