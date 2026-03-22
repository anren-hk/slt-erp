import type { CommonRecord } from '@slt/base-utils';
import type { LoginAccountInfoDTO, MenuItemDTO } from '@slt/services';

export type NavigateOptions = {
  search?: Record<string, any>;
  replace?: boolean;
};

export interface TabsSlice {
  activeId: TabId;
  tabs: MainTab[];
  refreshTabMap: Record<TabId, Record<string, boolean>>;
  menuList: MenuItemDTO[];
  /** 登录账号信息 */
  userInfo?: LoginAccountInfoDTO;
  navigate?: (route: string, options?: NavigateOptions) => void;
  actions: {
    setTabs: (tabs: MainTab[]) => void;
    addTab: (
      tab: MainTab,
      options?: { replace?: boolean; canBack?: boolean },
    ) => void;
    setActiveId: (id: TabId) => void;
    setRefreshTabMap: (id: TabId, data: Record<string, boolean>) => void;
    setNavigate: (
      fn: (route: string, options?: NavigateOptions) => void,
    ) => void;
    closeGlobalTab: (tab: MainTab) => void;
    updateGlobalActiveTabAttr: (data: CommonRecord) => void;
    setGlobalMenuList: (list: MenuItemDTO[]) => void;
    setUserInfo: (info?: LoginAccountInfoDTO) => void;
    updateGlobalTabAttrById: (id: TabId, data: CommonRecord) => void;
  };
}

export type GlobalStore = Omit<TabsSlice, 'actions'> & {
  actions: TabsSlice['actions'];
};

export type UserInfo = {
  name: string;
  pName: string;
  email: string;
  phone: string;
  puid: number;
  role: number;
  sessionId: string;
  status: number;
  type: number;
  userId: number;
  loginType: number;
  balance: number;
  apptype: number;
  anyMouse: number;
};
