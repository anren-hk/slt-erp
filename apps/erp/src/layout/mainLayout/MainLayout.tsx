import { MenuBar } from '@/components/base';
import GlobalMaterialUpload from '@/components/biz/globalMaterialUpload/globalMaterialUpload';
import { useNavigateRoute } from '@/hooks/useNavigateRoute';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useRefreshUserInfo } from '@/hooks/useRefreshUserInfo';
import { generateUniqueKey } from '@/router/helper';
import { routerMap } from '@/router/routerMap';
import {
  useActions,
  useActiveTab,
  useGlobalMenuList,
  useTabs,
  useUserInfo,
} from '@/store/system';
import { useManualCalculateCostTaskStore } from '@/store/useManualCalculateCostTaskStore';
import {
  ConfigProvider,
  Flex,
  IconFont,
  Layout,
  managementSystemTheme,
  msgError,
} from '@slt/base-ui';
import { UserAvatar } from '@slt/biz-ui';
import { net } from '@slt/net';
import { useQueryClient } from '@slt/net-query';
import {
  getFormComponent,
  logout,
  logRecordMenuClick,
  type MenuItemDTO,
} from '@slt/services';
import {
  clearLocalStorageIncludes,
  LAYOUT_MAIN_ID,
  OperateTerminalType,
  sltLogoUrl,
  SystemLogType,
  TABLE_RESIZE_TAG,
  UserType,
} from '@slt/utils';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useUnmount } from 'usehooks-ts';
import { PollingContextProvider } from './components/globalPolling/PollingContextProvider';
import { MainTabs } from './components/mainTabs/MainTabs';
import { NoticeDrawer } from './components/noticeDrawer/NoticeDrawer';
import { RenderLink } from './components/renderLink/RenderLink';
import { ScrollMessage } from './components/scrollMessage/ScrollMessage';
import { UploadDropDown } from './components/uploadDropDown/UploadDropDown';
import { useStyles } from './MainLayout.style';
import { useMainLayout } from './useMainLayout';
import.meta.glob('@/components/polling/*.tsx', { eager: true });

import { useTaskCenterPolling } from '@/hooks/useTaskCenterPolling';
import { useGlobalStore } from '@/store/store';

const { Header, Content } = Layout;

export default function MainLayout() {
  // 用来解决未登录状态跳转路由中间渲染的问题
  const [isLoading, setIsLoading] = useState(true); // 状态标识，表示是否在加载
  const { styles } = useStyles();

  const { openTab } = useOpenTab();
  const { content: outlet } = useMainLayout();
  const menuList = useGlobalMenuList();
  const activeTab = useActiveTab();
  const userInfo = useUserInfo();
  const { refreshUserInfo } = useRefreshUserInfo();
  const { navigateRoute } = useNavigateRoute();
  const {
    resetStore,
    updateGlobalTabAttrById,
    setTabs,
    updateGlobalActiveTabAttr,
    setFixedRoutes,
  } = useActions();
  const tabs = useTabs();
  const activePagePath = activeTab?.route ?? '';

  const queryClient = useQueryClient();
  const { stopManualCalcTaskPolling } = useManualCalculateCostTaskStore();
  // 任务中心轮询
  useTaskCenterPolling({
    userId: userInfo?.userId,
    interval: 3000,
  });
  useEffect(() => {
    if (userInfo) {
      setIsLoading(false);

      // 恢复固定标签
      void (async () => {
        const res = await net.fetch(getFormComponent());
        const uid = userInfo?.userId;
        const lockedItem = res?.data?.find?.(
          (item: any) =>
            item?.type === 'tabs' && item?.id === `mainTabs-locked`,
        );
        if (lockedItem?.data) {
          const list = JSON.parse(lockedItem.data || '[]') as Array<{
            id: string;
            name?: string;
            route: string;
            search?: Record<string, any>;
          }>;
          const currentTabs = useGlobalStore.getState().tabs;
          const existingIds = new Set(currentTabs.map((t) => t.id));
          const toAdd: MainTab[] = [];
          const fixedIds = new Set<string>();

          list.forEach((t) => {
            const id = generateUniqueKey(t.route, t.search ?? {});
            fixedIds.add(id);

            if (!existingIds.has(id)) {
              toAdd.push({
                id,
                name: t.name ?? '',
                route: t.route,
                search: t.search,
                isFixTab: true,
              });
            }
          });

          // 构建新的 tabs 数组：
          // 1. 遍历现有 tabs，如果 ID 在 fixedIds 中，设置 isFixTab=true
          // 2. 追加 toAdd
          const newTabs = currentTabs.map((t) => {
            if (fixedIds.has(t.id)) {
              return { ...t, isFixTab: true };
            }
            return t;
          });

          // 统一更新 store
          setTabs([...newTabs, ...toAdd]);

          // 同步 fixedRoutes 到 store (保存完整 MainTab 对象)
          const fixedRoutes: MainTab[] = list.map((t) => {
            const id = generateUniqueKey(t.route, t.search ?? {});
            return {
              id,
              name: t.name ?? '',
              route: t.route,
              search: t.search,
              isFixTab: true,
            };
          });
          setFixedRoutes(fixedRoutes);
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userInfo]); // 依赖 userInfo，每次变动时重新执行

  useUnmount(() => {
    queryClient.removeQueries();
  });

  const handleToEnterpriseInfo = () => {
    openTab(routerMap.enterpriseInfo.route);
  };

  const onLogout = useCallback(async () => {
    const res = await logout();
    const { success, message } = res;
    if (success) {
      resetStore();
      clearLocalStorageIncludes(TABLE_RESIZE_TAG);
      stopManualCalcTaskPolling();
      navigateRoute(routerMap.login.route);
    } else if (message && message !== 'success') {
      msgError(message);
    }
  }, [navigateRoute, resetStore, stopManualCalcTaskPolling]);

  /** 点击菜单记录日志 */
  const handleMenuClickLog = (menuName: string) => {
    const params = {
      menuName,
      logType: SystemLogType.ERP,
      operateTerminal: OperateTerminalType.PC,
    };
    net.fetch(logRecordMenuClick(params));
  };

  const onMenuClick = (menu: MenuItemDTO) => {
    handleMenuClickLog(menu.menuName);
    menu.pagePath && openTab(menu.pagePath);
  };

  const iconFontType = useMemo(() => {
    switch (userInfo?.tenantType) {
      case UserType['供应商']:
        return 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_228_88_6fb1e9e14fe1-4a4d-b0f7-05d2fc3dd9fc.png';
      case UserType['客户']:
        return 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_228_88_9ab21d0b3e97-493d-960f-4bc720b82ef5.png';
      case UserType['印刷厂']:
        return 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_228_88_2da9c9969864-46bf-af89-ce80704f14b0.png';
      default:
        return '';
    }
  }, [userInfo?.tenantType]);

  if (isLoading) {
    return <div />;
  }

  return (
    <ConfigProvider theme={managementSystemTheme}>
      <GlobalMaterialUpload />
      <PollingContextProvider>
        <Layout className={styles.main_layout}>
          <Flex className={styles.main_top} justify="space-between">
            <Flex justify="center" align="center">
              <img src={sltLogoUrl} className="mr-xs h-[34px]" />
              <img src={iconFontType} alt="" className="h-[22px]" />
            </Flex>
            <ScrollMessage />
            <Flex justify="center" align="center">
              {/* 选品市场 */}
              <RenderLink
                visible={userInfo?.tenantType !== UserType['印刷厂']}
                href={routerMap.marketHome.route}
                icon={
                  <IconFont
                    type="icon-ShoppingTwoTone"
                    className="text-[20px] text-primary"
                  />
                }
                label="选品市场首页"
              />
              {/* 导入导出 */}
              <RenderLink tooltip="任务中心">
                <UploadDropDown />
              </RenderLink>
              {/* 消息中心 */}
              <RenderLink authId="2211">
                <NoticeDrawer />
              </RenderLink>
              {/* 个人信息 */}
              <RenderLink showDivider={false}>
                <UserAvatar
                  type="erp"
                  loginUserInfo={userInfo}
                  onLogout={onLogout}
                  onUpdate={refreshUserInfo}
                  onToEnterpriseInfo={handleToEnterpriseInfo}
                />
              </RenderLink>
            </Flex>
          </Flex>
          <Flex className={styles.main_bottom}>
            <MenuBar
              menuList={menuList}
              activePagePath={activePagePath}
              onMenuClick={onMenuClick}
            />
            <Layout className={styles.content}>
              <Header className={styles.content_top}>
                {/** //TODO公共组件 */}
                <MainTabs />
              </Header>
              <Content className={styles.content_bottom} id={LAYOUT_MAIN_ID}>
                {outlet}
              </Content>
            </Layout>
          </Flex>
        </Layout>
      </PollingContextProvider>
    </ConfigProvider>
  );
}
