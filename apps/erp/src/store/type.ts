import type { CommonRecord } from '@slt/base-utils';
import type {
  BasicRollMessageQueryDTO,
  LoginAccountInfoDTO,
  MenuItemDTO,
  OrderLayoutInfoDTO,
  OrderStrategyEnumDataDTO,
} from '@slt/services';
import type { YTRequest } from '@slt/net';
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
  /** 订单策略枚举数据 */
  orderStrategyEnumData?: OrderStrategyEnumDataDTO;
  /**首页弹窗顺序优先级 */
  modalPriority: number;
  /** 税率管理启用状态 */
  openTaxRate?: boolean;

  /**订单页面布局信息 */
  orderLayoutInfo: OrderLayoutInfoDTO;

  /** 顶部滚动消息 */
  scrollMessageList: BasicRollMessageQueryDTO[];

  /** 固定标签路由列表 */
  fixedRoutes: MainTab[];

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
    setOrderStrategyEnumData: (info?: OrderStrategyEnumDataDTO) => void;
    setModalPriority: (value: number) => void;
    setOpenTaxRate: (value: boolean) => void;
    setOrderLayoutInfo: (value: OrderLayoutInfoDTO) => void;
    setScrollMessageList: (value: BasicRollMessageQueryDTO[]) => void;
    setFixedRoutes: (routes: MainTab[]) => void;
  };
}

export enum GlobalPollingTaskEnum {
  DATAMOVE = 'DATAMIGRATION',
  /** 去收款 */
  TOTRANSACTION = 'TOTRANSACTION',
  /** 收付款 */
  RECEIVEANDPAY = 'RECEIVEANDPAY',
  /** 创建对账单 */
  CREATESTATEMENT = 'CREATESTATEMENT',
  /** 新增/编辑费用单 */
  ADDORUPDATEEXPENSE = 'ADDORUPDATEEXPENSE',
  /***下载商品 */
  DOWNLOADGOODS = 'DOWNLOADGOODS',
  /** 平台账单 手动下载账单 */
  DOWNLOADBILL = 'DOWNLOADBILL',
  /** 账单处理规则-重新整理账单 */
  REARRANGEPLATFORMBILLS = 'REARRANGEPLATFORMBILLS',
  /** 平台账单 删除账单 */
  DELETEBILL = 'DELETEBILL',
}

export interface SuccessCondition {
  field: string;
  value: string | number;
}

type TabOptions = {
  to: string;
  options?: {
    replace?: boolean;
    name?: MainTab['name'];
    search?: MainTab['search'];
    tabSearch?: MainTab['tabSearch'];
    refresh?: MainTab['refresh'];
    canBack?: boolean;
  };
};

export type PollingMsgConfig = {
  title?: string;
  description?: string;
  openDetailTabs?: TabOptions;
  operateType?: 'save' | 'delete' | 'examine';
  extraConfig?: CommonRecord;
};

interface PollingTaskConfig {
  request:
    | YTRequest<any>
    | null
    | {
        api: string;
        method: 'POST' | 'GET';
      };
  params: any;
  interval?: number;
  msgConfig?: PollingMsgConfig;
  //是否持久化
  persist?: boolean;
  //用户ID，用于持久化隔离
  userId?: string;
  //任务类型，用于区分不同业务处理器
  taskType?: GlobalPollingTaskEnum;
}

interface PollingTask {
  taskId: string;
  status: 'idle' | 'polling' | 'success' | 'error';
  error: string | null;
  result: YTRequest<unknown> | null;
  config: PollingTaskConfig;
  successCondition: SuccessCondition[];
}

export interface PollingState {
  pollingTasks: PollingTask[];
}

export interface PollingActions {
  startPolling: (payload: {
    //轮询请求配置
    request: YTRequest<any> | null;
    //轮询任务id
    taskId: string;
    //轮询请求参数
    params?: any;
    //轮询间隔
    interval?: number;
    //轮询成功条件
    successCondition?: SuccessCondition[];
    //轮询成功消息配置
    msgConfig?: PollingMsgConfig;
    //轮询成功结果回调
    onPollingCallback?: (data: any) => void | undefined;
    //任务类型，用于区分不同业务处理器
    taskType?: GlobalPollingTaskEnum;
    isFirstExec?: boolean;
  }) => void;
  stopPolling: (taskId?: string) => void;
  clearPollingTask: (taskId?: string) => void;
  restorePollingTask: () => void;
  checkPollingTask: () => void;
}

// 更新 GlobalStore，包含 TabsSlice 的所有属性和 PollingState，以及合并的 actions
export type GlobalStore = Omit<TabsSlice, 'actions'> &
  PollingState & {
    actions: TabsSlice['actions'] & PollingActions;
  };

export type UserInfo = {
  /** 是否是超级管理员 */
  admin: boolean;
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
  adminMobile: string;
  /**订单导出包含收货信息时是否需要验证码校验，仅第一次需要 */
  allowExport: number;
};
