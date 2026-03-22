import {
  useActions,
  useActiveId,
  useHomeSubmenu,
  useTabs,
} from '@/store/system';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { RightMenuKeys } from '../../types';
import { awaitTime } from '@/utils/common';
import { unsavedChangesDiscardConfirm } from '@slt/base-ui';

export const useMainTabs = () => {
  const tabs = useTabs();
  const activeId = useActiveId();
  const { changeTab } = useOpenTab();
  const { setTabs, setRefreshTabMap, closeTab } = useActions();
  const homeSubmenu = useHomeSubmenu();
  const isLastAndHome =
    tabs.length === 1 && homeSubmenu.pagePath === tabs[0]?.route;

  /**切换tab */
  const onChange = (key: string) => {
    const menu = tabs.find((item) => item.id === key);

    if (menu) {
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
  const onFixTab = (tab: MainTab) => {
    //TODO调接口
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
  };

  return {
    activeId,
    tabs,
    isLastAndHome,
    onChange,
    onCloseTab,
    handleMenuClick,
    onCloseCurrentTab,
  };
};
