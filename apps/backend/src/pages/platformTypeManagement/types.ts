export type Options = {
  key: string;
  value: string;
};
export type AddPlatformTypeProps = {
  authId?: string;
  id?: string;
  dockingTypeList: Options[];
  authTypeList: Options[];
  onReload: () => void;
};

export type PlatformTypeDTO = {
  /** 平台名称(必填) */
  platformName: string;

  /** 平台代码(必填) */
  platformCode: string;

  /** logo url(必填) */
  platformLogoUrl: string;

  /** 排序号(1-999)(必填) */
  sortIndex: number;

  /** 启用/禁用标识 0 禁用 1 启用(必填) */
  enable: number;

  /** 授权类型 1 服务订购 2 直接 3 输入 4 无需授权(必填) */
  authType: number;

  /** 对接类型 1 店铺 2 面单 3 店铺 + 面单(必填) */
  dockingType: number;

  /** 订购费用 */
  orderingFee?: number;

  /** 订购返款费用 */
  refundFee?: number;

  /** 服务费率 2位小数 */
  rate?: number;

  /** 授权说明文档url */
  authDescUrl?: string;

  /** 平台规则url */
  platformRuleUrl?: string;

  /** 服务订购url */
  serviceOrderingUrl?: string;
};
