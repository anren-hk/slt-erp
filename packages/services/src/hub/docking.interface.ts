export interface HubDockingQimenQueryPageParams {
  /**
   * 对接系统id
   */
  configId?: number;
  /**
   * 配置类型
   */
  configType: number;
  /**
   * 结束时间
   */
  endTime?: string;
  /**
   * 商家名称
   */
  sellerName?: string;
  /**
   * 起始时间
   */
  startTime?: string;
  /**
   * 对接状态
   */
  status?: number;
  /**
   * 客户名称
   */
  userName?: string;
  /**
   * 仓库id
   */
  warehouseId?: number;
  [property: string]: any;
}

/**
 * PageVODockingPageQueryVO
 */
export interface PageVODockingPageQueryVO {
  list?: DockingPageQueryVO[];
  page?: number;
  pageSize?: number;
  total?: number;
  totalPage?: number;
  [property: string]: any;
}

/**
 * 对接列表
 *
 * DockingPageQueryVO
 */
export interface DockingPageQueryVO {
  /**
   * 申请截图
   */
  applyImg?: string;
  /**
   * 申请时间
   */
  applyTime?: string;
  /**
   * 配置id
   */
  configId?: number;
  /**
   * 配置类型
   */
  configType?: string;
  /**
   * 确认时间
   */
  confirmTime?: string;
  /**
   * appKeyConfig
   */
  dockingAppNameVO?: DockingAppNameVO;
  /**
   * 主键
   */
  id?: number;
  /**
   * 上线时间
   */
  onlineTime?: string;
  /**
   * 货主编码
   */
  ownerNo?: string;
  /**
   * 商家名称
   */
  sellerName?: string;
  /**
   * 对接状态
   */
  status?: number;
  /**
   * 客户名称
   */
  userName?: string;
  /**
   * 仓库编码
   */
  warehouseNo?: string;
  /**
   * 仓库id
   */
  warehouseId?: number;
  /**
   * 云仓名称
   */
  warehouseName?: string;
  [property: string]: any;
}

/**
 * appKeyConfig
 *
 * DockingAppNameVO
 */
export interface DockingAppNameVO {
  /**
   * appKey
   */
  appKey?: string;
  /**
   * app名称
   */
  appName?: string;
  /**
   * 配置类型
   */
  configType?: number;
  /**
   * 主键
   */
  id?: number;

  [property: string]: any;
}

/**
 * DockingOperateQueryVO
 */
export interface DockingOperateQueryVO {
  /**
   * 申请截图
   */
  applyImg?: string;
  /**
   * 上线截图
   */
  onlineImg?: string;
  /**
   * 配置类型
   */
  configType?: string;
  /**
   * 主键
   */
  id: string;
  /**
   * 货主编码
   */
  ownerNo?: string;
  /**
   * 商家名称
   */
  sellerName?: string;
  /**
   * 客户名称
   */
  userName?: string;
  /**
   * 仓库id
   */
  warehouseId?: number;
  /**
   * 对接系统（仓库名称）
   */
  warehouseName?: string;
  /**
   * 仓库code
   */
  warehouseNo?: string;

  /**
   * appKeyConfig
   */
  dockingAppNameVO?: DockingAppNameVO;
  [property: string]: any;
}

export interface HubDockingQimenAppKeyListParams {
  /**
   * appKey
   */
  appKey?: string;
  /**
   * 配置名称
   */
  appName?: string;
  /**
   * 配置类型
   */
  configType: string;
  /**
   * 是否启用
   */
  enable?: boolean;
  page?: number;
  pageSize?: number;
  [property: string]: any;
}

/**
 * PageVOAppKeyConfigPageQueryVO
 */
export interface PageVOAppKeyConfigPageQueryVO {
  list?: AppKeyConfigPageQueryVO[];
  page?: number;
  pageSize?: number;
  total?: number;
  totalPage?: number;
  [property: string]: any;
}

/**
 * 对接AppKey列表
 *
 * AppKeyConfigPageQueryVO
 */
export interface AppKeyConfigPageQueryVO {
  /**
   * AppKey
   */
  appKey?: string;
  /**
   * 配置名称
   */
  appName?: string;
  /**
   * 是否启用 0 禁用 1 启用
   */
  enable?: boolean;
  /**
   * 主键
   */
  id: string;
  /**
   * 备注
   */
  remark?: string;
  [property: string]: any;
}

/**
 * AppKeyConfigSaveRequest
 */
export interface HubDockingQimenAppKeySaveParams {
  /**
   * appKey
   */
  appKey: string;
  /**
   * app名称
   */
  appName: string;
  /**
   * 配置类型
   */
  configType: number;
  /**
   * 备注
   */
  remark?: string;
  [property: string]: any;
}

/**
 * DockingOperateRequest
 */
export interface HubDockingQimenOperateUpdateParams {
  /**
   * 对接系统
   */
  dockingAppName?: string;
  /**
   * 申请截图
   */
  applyImg?: string;
  /**
   * 对接类型
   */
  configType?: string;
  /**
   * 主键
   */
  id: string;
  /**
   * OMS-上线截图
   */
  onlineImg?: string | string[];
  /**
   * 货主编码
   */
  ownerNo?: string;
  /**
   * 商家名称
   */
  sellerName?: string;
  /**
   * 对接状态
   */
  status?: number;
  [property: string]: any;
}

export type HubDockingERPPageDTO = {
  /**
   * 主键
   */
  id: string;
  /**
   * 三方系统类型
   */
  erpType: string;
  /**
   * 三方系统名称
   */
  erpName: string;
  /**
   * 授权状态
   */
  authorizeStatus: number;
  /**
   * 授权到期时间
   */
  authorizeExpiredTime: string;
  /**
   * 启用状态
   */
  status: number;
  /**
   * 对接设置配置
   * json字符串 { autoPushGoodsToErp: boolean }
   */
  config: string;
  /**
   * 授权主体编码
   */
  tenantId?: string;
  /**
   * 授权主体名称
   */
  authorizeEntityName?: string;
};

export type HubDockingErpSettingsFieldList = {
  erpFieldDefineId: string | number;
  erpField: string | number;
  erpType: string | number;
  fieldType: string | number;
  bizType: string | number;
  sysField: string | number;
  sysFieldDesc: string | number;
  selectErpFields: string;
  customFieldShowName?: string;
  goodsNameKeywordNum: number;
  config: string;
  customFieldShow: boolean;
};

export type HubDockingErpSettingsGetDTO = {
  fieldList: HubDockingErpSettingsFieldList[];
  configId?: string | number | undefined;
  config?: string;
};

/**
 * 保存抓取商品设置、字段映射参数
 */
export type HubDockingErpSettingsSaveParams = {
  dockingId: string | number;
  bizType: number;
  configId?: string | number | undefined;
  config: string;
  fieldList: Array<HubDockingErpSettingsFieldList>;
};

export type hubDockingErpDetailListDTO = {
  id: string;
  gmtModified: string;
  erpName: string;
  downloadType: number;
  bizDesc: string;
  bizType: string | number;
  downloadStatusDesc: string;
  totalNum: number;
  successNum: number;
  failedNum?: number;
  createUserName: string;
  downloadStatus?: number;
  detailInfo: string;
  downloadGoodsType?: number;
  beginTime?: string;
  endTime?: string;
  includeItemType?: number;
  gmtCreate?: string;
};
