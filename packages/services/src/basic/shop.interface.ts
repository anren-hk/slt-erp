import type { PlatformTypeEnum, RollMessageType } from '@slt/utils';
import type { StrOption } from '@slt/base-ui';

export type AddShopParams = {
  /**
   * 售后单下载状态
   */
  afterSaleOrderDownloadStatus: number;
  /**
   * 自动预发货
   */
  autoDeliver: number;
  /**
   * 预发货配置
   */
  autoDeliverConfig: AutoDeliverConfig;
  /**
   * 发货地址
   */
  deliverAddress: DeliverAddress;
  /**
   * 启用状态，0：未启用；1：启用
   */
  enable: number;
  /**
   * 默认快递
   */
  expressId: number;
  /**
   * 授权，0：待授权，2：无需授权
   */
  extStatus: number;
  /**
   * 店铺id，更新的时候需要传id
   */
  id: number;
  /**
   * 商品下载状态
   */
  itemDownloadStatus: number;
  /**
   * 订单下载状态
   */
  orderDownloadStatus: number;
  /**
   * 收款账户id
   */
  settleAccountId: number;
  /**
   * 平台logo
   */
  platformLogoUrl: string;
  /**
   * 平台类型，1：线下，2：奇门，3：淘宝，4：天猫，5：京东，6：拼多多，7：抖音，8：快手，9：有赞，10：小红书，11：快团团，12：微信视频号
   */
  platformType: number;
  /**
   * 备注
   */
  remark: string;
  /**
   * 店铺名称
   */
  shopName: string;
  /**
   * 店铺类型，1:线上店铺；2:线下店铺；3:面单店铺；4:奇门店铺
   */
  shopType: number;
  /**
   * 店铺简称
   */
  shortName: string;
  /**
   * 默认仓库
   */
  warehouseId: number;
};

/**
 * 预发货配置
 */
export type AutoDeliverConfig = {
  afterPaidTime: number;
  beforeDeadlineTime: number;
  deliverPoint: number;
};

/**
 * 发货地址
 */
export type DeliverAddress = {
  /**
   * 发货人市
   */
  deliverCity: string;
  /**
   * 发货人市code
   */
  deliverCityCode: string;
  /**
   * 发货人详细地址
   */
  deliverDetailAddress: string;
  /**
   * 发货人区
   */
  deliverDistrict: string;
  /**
   * 发货人区code
   */
  deliverDistrictCode: string;
  /**
   * 发货人手机
   */
  deliverMobile: string;
  /**
   * 发货人名
   */
  deliverName: string;
  /**
   * 发货人省
   */
  deliverProvince: string;
  /**
   * 发货人省code
   */
  deliverProvinceCode: string;
  /**
   * 发货人街道
   */
  deliverStreet: string;
  /**
   * 发货人街道code
   */
  deliverStreetCode: string;
};

export type ShopDetailItem = {
  id: string;
  enable: number;
  gmtCreate: string;
  gmtModified: string;
  tenantId: string;
  tenantName: string;
  shopName: string;
  shortName: string;
  shopType: number;
  shopTypeDesc: string;
  warehouseId: string;
  expressId: string;
  platformType: number;
  platformTypeDesc: string;
  platformLogoUrl: string;
  platformChannel: number;
  extShopId: string;
  extShopName: string;
  extStatus: number;
  extStatusDesc: string;
  authEffectTime: string;
  authExpireTime: string;
  itemDownloadStatus: number;
  orderDownloadStatus: number;
  autoDeliver: number;
  autoDeliverConfig: string;
  afterSaleOrderDownloadStatus: number;
  createUserId: string;
  createUserName: string;
  modifiedUserId: string;
  modifiedUserName: string;
  remark: string;
  deliverAddress: string;
  settleAccountId?: string;
  settleAccountName?: string;
  expressName?: string;
  warehouseName?: string;
  merchantId?: string;
};

export type PlatformMappingDTO = {
  key: string;
  value: string;
  desc: string;
};

export interface QueryShopListDTO {
  /**
   * 售后下载状态，0：未开启；1：开启
   */
  afterSaleOrderDownloadStatus?: number;
  /**
   * 授权开始时间
   */
  authEffectTime: string;
  /**
   * 授权到期时间
   */
  authExpireTime: string;
  /**
   * 自动发货，0：未开启；1：开启
   */
  autoDeliver?: number;
  /**
   * 自动发货配置
   */
  autoDeliverConfig?: AutoDeliverConfig;
  deliverAddress?: DeliverAddress;
  /**
   * 启用状态，0：未启用；1：已启用
   */
  enable?: number;
  /**
   * 默认快递id
   */
  expressId?: number;
  /**
   * 平台店铺id
   */
  extShopId: string;
  /**
   * 平台店铺名称
   */
  extShopName: string;
  /**
   * 授权状态，0：未授权，1：已授权，2：无需授权，3：授权失效
   */
  extStatus: number;
  /**
   * 授权状态
   */
  extStatusDesc: string;
  /**
   * 店铺id
   */
  id: string;
  /**
   * 商品下载状态，0：未开启；1：开启
   */
  itemDownloadStatus?: number;
  /**
   * 订单下载状态，0：未开启；1：开启
   */
  orderDownloadStatus?: number;
  /**
   * 平台logo
   */
  platformLogoUrl: string;
  /**
   * 平台类型，1：线下，2：奇门，3：淘宝，4：天猫，5：京东，6：拼多多，7：抖音，8：快手，9：有赞，10：小红书，11：快团团，12：微信视频号
   */
  platformType: PlatformTypeEnum;
  /**
   * 平台类型
   */
  platformTypeDesc: string;
  remark?: string;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 店铺类型，1:线上店铺；2:线下店铺；3:面单店铺；4:奇门店铺
   */
  shopType: number;
  /**
   * 店铺类型
   */
  shopTypeDesc: string;
  /**
   * 店铺简称
   */
  shortName?: string;
  /**
   * 默认仓库id
   */
  warehouseId?: number;
  platformDistributionItemSyncTime?: string;
  /**授权类型 */
  authType: number;
  brandOptions?: { key: string; value: string }[];
  /** 分摊金额 */
  apportionAmount?: string | number;
  /** 已有的费用明细对应的分摊明细 */
  categoryShareAmountList?: {
    categoryId: string;
    shareAmount?: string | number;
  }[];
  /**账单拉取授权 0-未授权 1-已授权 */
  platformBillAuthStatus?: number;
  /**
   * 额外信息，包含了拉取授权的京东二级商户号数据
   * 京东二级商户号 subShopId
   */
  extra?: string;
}

export type BasicQueryShopListParams = {
  /**平台类型 */
  platformType?: number;
  platformTypes?: number[];
  shopType?: ShopTypeEnum;
  shopTypes?: ShopTypeEnum[];
  shopName?: string;
  /** 0：未授权；1：已授权；2：无需授权；3：授权失效 */
  extStatus?: number;
  extStatuses?: number[];
  page?: number;
  pageSize?: number;
  /**1:启用、0：禁用 */
  enable?: number;
};

export enum ShopTypeEnum {
  '线上店铺' = 1,
  '线下店铺' = 2,
  '面单店铺' = 3,
  '奇门店铺' = 4,
}

export type BasicShopPullDownShowParams = {
  /** 启用状态 0：未启用 1：启用 */
  enable?: number;
  /** 店铺名称 */
  shopName?: string;
  /** 店铺类型 1:线上店铺 2:线下店铺 3:面单店铺 4:奇门店铺 */
  shopType?: number;
  /** 店铺类型多选 */
  shopTypes?: number[];
  /** 平台类型 */
  platformType?: number;
  /** 平台类型多选 */
  platformTypes?: number[];
  /** 授权状态 0：未授权 1：已授权 2：无需授权 3：授权失效 */
  extStatus?: number;
};

export type PullDownPlatformShopDTO = {
  id: string;
  /** 店铺类型 */
  shopType?: number;
  /** 店铺名称 */
  shopName: string;
};

export type BasicShopPullDownShowDTO = {
  /** 平台icon */
  platformImage?: string;
  /** 平台名称 */
  platformName: string;
  /** 平台类型 */
  platformType: number;
  /** 平台店铺数据 */
  shopVOList?: PullDownPlatformShopDTO[];
};

export type BasicShopSearchInputParams = {
  searchKey?: string;
  /**启用状态 */
  enable?: boolean;
  /**授权状态 */
  status?: number;
  /**店铺类型 */
  typeList?: number[];
};

export type BasicShopSearchInputDTO = {
  /**店铺名称 */
  key: string;
  /**店铺id */
  value: string;
  extra: string;
  /** 状态 */
  enable?: boolean;
};
export type BasicShopTbAfterSaleQueryDTO = {
  /**
   * 是否设置默认子账号，0:无，1:有
   */
  hasDefault: number;
  /**
   * 平台类型
   */
  platformType: number;
  /**
   * 店铺id
   */
  shopId: string;
  /**
   * 店铺名称
   */
  shopName: string;
  /**平台logo */

  platformLogoUrl?: string;
};

export type BasicSubShopQueryDTO = {
  /**
   * 是否为默认，1：是，0：否
   */
  defaultStatus: number;
  /**
   * 授权状态，0:未授权，1：已授权，3：授权失效
   */
  extStatus: string;
  /**
   * 创建时间
   */
  gmtCreate: string;
  /**
   * 更新时间
   */
  gmtModified: string;
  /**
   * 子账号id
   */
  id: string;
  /**
   * 是否有退款权限，1：有，0：无
   */
  refundPermission: number;
  /**
   * 平台子账号id
   */
  subId: number;
  /**
   * 平台账号昵称
   */
  subShopNick: string;
};

export type BasicShopOverdueQueryDTO = {
  /**
   * 授权到期时间
   */
  authExpireTime: string;
  /**
   * 店铺id
   */
  id: string;
  /**
   * 过期提醒，0：不提醒，1：提醒
   */
  overdueRemind: string;
  /**
   * 平台类型
   */
  platformType: string;
  /**
   * 平台类型说明
   */
  platformTypeDesc: string;
  /**
   * 平台类型logo
   */
  platformTypeLogo: string;
  /**
   * 距离过期天数
   */
  remainDays: number;
  /**
   * 店铺名称
   */
  shopName: string;
  /**店铺类型 */
  shopType: number;
  /**授权类型 */
  authType: number;
  platformLogoUrl?: string;
};

export type BasicRollMessageQueryDTO = {
  /**
   * 消息id
   */
  id: string;
  /**
   * 消息内容
   */
  messageInfo: string;
  /**
   * 消息类型
   */
  messageType: RollMessageType;
  /**
   * 展示状态，0：不展示，1：展示
   */
  showStatus: string;
  /**
   * 额外信息
   * * 超期应收款为客户ids
   */
  extraInfo?: StrOption[];
};

export type BasicShopPullDownShowByTenantIdDTO = {
  platformImage?: string;
  platformName?: string;
  platformType?: number;
  shopVOList?: {
    id: string;
    platformLogoUrl?: string;
    platformType?: number;
    platformTypeDesc?: string;
    shopName?: string;
    shopType?: number;
    shopTypeDesc?: string;
  }[];
};

export type BasicQueryDefaultAccountParams = {
  key: string;
  value: number;
  extra?: string;
  /** 状态 */
  enable?: boolean;
};
