import { useMainLayout } from './useMainLayout';
import { MainTabs } from './components/mainTabs/MainTabs';
import {
  Flex,
  Layout,
  msgError,
  Image,
  ConfigProvider,
  managementSystemTheme,
} from '@slt/base-ui';
import { UserAvatar } from '@slt/biz-ui';
import { useCallback } from 'react';
import {
  OperateTerminalType,
  SystemLogType,
  TABLE_RESIZE_TAG,
  clearLocalStorageIncludes,
  sltLogoUrl,
} from '@slt/utils';
import { useStyles } from './MainLayout.style';
import {
  useActions,
  useActiveTab,
  useGlobalMenuList,
  useUserInfo,
} from '@/store/system';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { logRecordMenuClick, logout, type MenuItemDTO } from '@slt/services';
import { useRefreshUserInfo } from '@/hooks/useRefreshUserInfo';
import { MenuBar } from '@/components/base';
import { useNavigateRoute } from '@/hooks/useNavigateRoute';
import { net } from '@slt/net';
import { useQueryClient } from '@slt/net-query';
import { useUnmount } from 'usehooks-ts';
import { RenderLink } from './components/renderLink/RenderLink';
import { UploadDropDown } from './components/uploadDropDown/UploadDropDown';

const { Header, Content } = Layout;

export default function MainLayout() {
  const { styles } = useStyles();

  const { openTab } = useOpenTab();
  const { content: outlet } = useMainLayout();
  const menuList = useGlobalMenuList();
  const activeTab = useActiveTab();
  const userInfo = useUserInfo();
  const { refreshUserInfo } = useRefreshUserInfo();
  const { navigateRoute } = useNavigateRoute();
  const { resetStore } = useActions();

  const queryClient = useQueryClient();

  useUnmount(() => {
    queryClient.removeQueries();
  });

  const onLogout = useCallback(async () => {
    const res = await logout();
    const { success, message } = res;
    if (success) {
      resetStore();
      clearLocalStorageIncludes(TABLE_RESIZE_TAG);
      navigateRoute(routerMap.login.route);
    } else if (message && message !== 'success') {
      msgError(message);
    }
  }, [navigateRoute, resetStore]);

  const activePagePath = activeTab?.route ?? '';

  /** 点击菜单记录日志 */
  const handleMenuClickLog = (menuName: string) => {
    const params = {
      menuName,
      logType: SystemLogType.BACKEND,
      operateTerminal: OperateTerminalType.PC,
    };
    net.fetch(logRecordMenuClick(params));
  };

  const onMenuClick = (menu: MenuItemDTO) => {
    handleMenuClickLog(menu.menuName);
    menu.pagePath && openTab(menu.pagePath);
  };

  return (
    <ConfigProvider theme={managementSystemTheme}>
      <Layout className={styles.main_layout}>
        <Flex className={styles.main_top} justify="space-between">
          <Flex justify="center" align="center">
            <Image src={sltLogoUrl} preview={false} height={28} />
          </Flex>
          <Flex justify="center" align="center">
            <RenderLink tooltip="任务中心">
              <UploadDropDown />
            </RenderLink>
            <Flex justify="center" align="center">
              <UserAvatar
                type="backend"
                loginUserInfo={userInfo}
                onLogout={onLogout}
                onUpdate={refreshUserInfo}
              />
            </Flex>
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
            <Content className={styles.content_bottom}>{outlet}</Content>
          </Layout>
        </Flex>
      </Layout>
    </ConfigProvider>
  );
}
