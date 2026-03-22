import type { CommonTableResultVO } from '../common.types';

export type AddPlatformTypeParams = {
  id?: number;
  /**
   * 平台名称 (必填)
   */
  platformName: string;

  /**
   * 平台代码 (必填)
   */
  platformCode: string;

  /**
   * Logo URL (必填)
   */
  platformLogoUrl: string;

  /**
   * 排序号 (1-999) (必填)
   */
  sortIndex: number;

  /**
   * 启用/禁用标识 0 禁用 1 启用 (必填)
   */
  enable: number;

  /**
   * 授权类型 1 服务订购 2 直接 3 输入 4 无需授权 (必填)
   */
  authType: number;

  /**
   * 对接类型 1 店铺 2 面单 3 店铺 + 面单 (必填)
   */
  dockingType: number;

  /**
   * 订购费用
   */
  orderingFee?: number; // 可选字段，允许为空

  /**
   * 订购返款费用
   */
  refundFee?: number; // 可选字段，允许为空

  /**
   * 服务费率 2位小数
   */
  rate?: number; // 可选字段，允许为空

  /**
   * 授权说明文档URL
   */
  authDescUrl?: string; // 可选字段，允许为空

  /**
   * 平台规则URL
   */
  platformRuleUrl?: string; // 可选字段，允许为空

  /**
   * 服务订购URL
   */
  serviceOrderingUrl?: string; // 可选字段，允许为空
};

export type PlatformTypeDetail = {
  id: number;
  platformName: string;
  platformCode: string;
  platformLogoUrl: string;
  authDescUrl: string;
  platformRuleUrl: string;
  serviceOrderingUrl: string;
  sortIndex: number;
  enable: number;
  dockingType: number;
  authType: number;
  dockingTypeCaption: string;
  authTypeCaption: string;
  orderingFee: string;
  refundFee: string;
  rate: string;
  modifiedUserName: string;
  gmtCreate: string;
  gmtModified: string;
  platformType?: number;
};

export type PlatformTypeManagementListParams = {
  platformName?: string;
  platformCode?: string;
  enable?: number;
  authType?: number;
  dockingType?: number;
  excludePlatformCodes?: string[];
};

export type PlatformTypeManagementListDTO =
  CommonTableResultVO<PlatformTypeDetail>;
