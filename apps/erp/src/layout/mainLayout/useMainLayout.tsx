import { useEffect, useMemo, useRef, useTransition } from 'react';
import { useMount } from 'ahooks';
import { useLocation, useOutlet } from 'react-router-dom';
import {
  checkTabAndPath,
  formatUrlSearchToRecord,
  getAuthIdByPageRoute,
} from '@/router/helper';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabs } from '@/store/system';
import PageWrapper from './PageWrapper';
import { msgWarn, useAppContext } from '@slt/base-ui';
import { routerMap } from '@/router/routerMap';
import { useMenuList } from '@/hooks/useMenuList';
import { useOrderStrategyEnumData } from '@/hooks/bizHooks/useOrderStrategyEnumData';
import { useFinanceTaxRateMgmtSetting } from '@/hooks/bizHooks/useFinanceTaxRateMgmtSetting';
import { useOrderLayoutInfo } from '@/hooks/bizHooks/useOrderLayoutInfo';

export const useMainLayout = () => {
  const renderedRoutes = useRef<Map<TabId, React.ReactElement | null>>(
    new Map(),
  );
  const [isPendingContent, startContentTransition] = useTransition();
  const { pathname, search } = useLocation();
  const currentUrl = `${pathname}${search}`;
  const tabs = useTabs();
  const { openTab, updateTabsWhenPopstate } = useOpenTab();
  const outlet = useOutlet();

  const { isLoading: isLoadingMenuList } = useMenuList();

  useOrderStrategyEnumData();
  useFinanceTaxRateMgmtSetting();
  useOrderLayoutInfo();

  // 不能使用 activeId
  const currentTab = useMemo(
    () => tabs.find((tab) => checkTabAndPath({ tab, url: currentUrl })),
    [tabs, currentUrl],
  );

  const tabId = currentTab?.id;

  const { authIds, setDynamicState } = useAppContext();

  // 当 outlet 变化时，使用 transition 更新组件
  useEffect(() => {
    if (tabId && !renderedRoutes.current.get(tabId)) {
      startContentTransition(() => {
        renderedRoutes.current.set(tabId, outlet);
      });
    }
  }, [tabId, outlet]);

  // 第一次进入时，解析 url 并打开对应的 tab
  useMount(() => {
    openTab(pathname, {
      search: formatUrlSearchToRecord(search),
    });
  });

  useEffect(() => {
    setDynamicState?.({ openTab });
  }, [openTab, setDynamicState]);

  useEffect(() => {
    /**ignoreAuth-某些场景不受权限控制,例：新增\编辑单据后能查看单据详情*/
    const { ignoreAuth = 'false' } = formatUrlSearchToRecord(search);
    if (authIds?.length) {
      const authId = getAuthIdByPageRoute(pathname) + '';
      if (!authIds.includes(authId) && ignoreAuth !== 'true') {
        // 没有权限的页面，回到首页
        msgWarn('您没有访问该页面的权限，请联系管理员');
        openTab(routerMap.index.route, {
          replace: true,
        });
      }
    }
  }, [authIds, openTab, pathname, search]);

  // 处理浏览器的前进后退操作
  useEffect(() => {
    window.addEventListener('popstate', updateTabsWhenPopstate);

    return () => {
      window.removeEventListener('popstate', updateTabsWhenPopstate);
    };
  }, [updateTabsWhenPopstate]);

  useEffect(() => {
    // 遍历一遍renderedRoutes，查看每个route是否在tabs中存在，不存在的，需要删除缓存
    Array.from(renderedRoutes.current.entries()).forEach(([id]) => {
      if (!tabs.some((tab) => tab.id === id)) {
        renderedRoutes.current.delete(id);
      }
    });
  }, [tabs]);

  const content = useMemo(() => {
    return (
      <>
        {Array.from(renderedRoutes.current.entries()).map(([id, component]) => {
          const visible = id === tabId;
          const tab = tabs.find((tab) => tab.id === id);

          if (!tab) {
            return null;
          }

          // 使用组合的 pending 状态
          const isLoading = (visible && isPendingContent) || isLoadingMenuList;

          return (
            <PageWrapper
              key={id}
              id={id}
              isActive={visible}
              isLoading={isLoading}
            >
              {component}
            </PageWrapper>
          );
        })}
      </>
    );
  }, [tabId, tabs, isPendingContent, isLoadingMenuList]);

  return { content };
};
