import type { CommonRecord } from '@slt/base-utils';

export enum MarketBannerType {
  '图片' = 1,
  '视频' = 2,
}

export enum MarketBannerZoneType {
  '广告' = 1,
  '活动' = 2,
}

export enum MarketBannerDisplayType {
  'PC端' = 1,
  '小程序' = 2,
  'PC端和小程序' = 3,
}

/** banner跳转类型 */
export enum MarketBannerHookType {
  '无' = 1,
  '系统页面' = 2,
  '平台专区' = 3,
  '平台活动' = 4,
  '商品详情' = 5,
  '供应商分销商城' = 6,
  '商品分类' = 7,
  '平台公告' = 8,
  '自定义链接' = 9,
}

export enum MarketBannerHookContentSystemPage {
  '首页' = '1',
}

export type BmsBannerBossPageParams = CommonRecord & {
  /**
   * 类型 1-图片 2-视频
   */
  bannerTypes?: Array<MarketBannerType>;
  createTimeEnd?: string;
  /**
   * 创建时间范围
   */
  createTimeStart?: string;
  /**
   * 创建人
   */
  createUserIds?: number[];
  /**
   * 展示用户端
   */
  displays?: Array<MarketBannerDisplayType>;
  /**
   * 启用状态
   */
  enable?: boolean;
  /**
   * 跳转类型
   */
  hookTypes?: Array<MarketBannerHookType>;
  modifiedTimeEnd?: string;
  /**
   * 最近修改时间范围
   */
  modifiedTimeStart?: string;
  /**
   * 最近修改人
   */
  modifiedUserIds?: number[];
  /**
   * banner名称
   */
  name?: string;
  page?: number;
  pageSize?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 生效时间范围
   */
  startTimeEnd?: string;
  /**
   * 生效时间范围
   */
  startTimeStart?: string;
  /**
   * 1:广告banner 2:活动banner
   */
  type: MarketBannerZoneType;
};

export type BmsBannerBossPageDTO = CommonRecord & {
  /**
   * banner类型
   */
  bannerType?: MarketBannerType;
  /**
   * 创建人用户id
   */
  createUserId?: number;
  /**
   * 创建人用户名
   */
  createUserName?: string;
  /**
   * 是否删除
   */
  delete?: boolean;
  /**
   * 展示客户端
   */
  display?: MarketBannerDisplayType;
  /**
   * 生效状态  包含待生效 生效中 已失效
   */
  effectiveStatus?: string;
  /**
   * 状态 1-启用 0-禁用
   */
  enable?: boolean;
  /**
   * 结束时间
   */
  endTime?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * 跳转内容
   */
  hookContent?: string;
  /**
   * 跳转类型
   */
  hookType?: MarketBannerHookType;
  id: string;
  /**
   * 最后修改人用户id
   */
  modifiedUserId?: number;
  /**
   * 最后修改人用户名
   */
  modifiedUserName?: string;
  /**
   * banner名称
   */
  name?: string;
  /**
   * PC端图片
   */
  pcImg?: string;
  /**
   * 是否默认 1-是 2-不是
   */
  preset?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 排序值
   */
  sortOrder?: number;
  /**
   * 开始时间
   */
  startTime?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 类型 1:广告banner 2:活动banner
   */
  type?: MarketBannerZoneType;
  /**
   * 微信小程序图片
   */
  wxMicroAppImg?: string;
  /** 是否长期有效 */
  noExpiration?: boolean;
};

export type BmsBannerBossEnableParams = CommonRecord & {
  /**
   * 更新启用状态
   */
  enable: boolean;
  /**
   * 启用/禁用的id集合
   */
  ids: Array<string>;
  type: MarketBannerZoneType;
};

export type BmsBannerBossDeleteParams = CommonRecord & {
  /**
   * 删除的id集合
   */
  ids: Array<string>;
};

export type BmsBannerBossAddOrUpdateParams = CommonRecord & {
  /**
   * banner类型
   */
  bannerType: MarketBannerType;
  /**
   * 创建人用户id
   */
  createUserId?: number;
  /**
   * 创建人用户名
   */
  createUserName?: string;
  /**
   * 展示客户端
   */
  display?: MarketBannerDisplayType;
  /**
   * 结束时间
   */
  endTime?: string;
  /**
   * 跳转链接
   */
  hookContent?: string;
  /**
   * 跳转类型
   */
  hookType: MarketBannerHookType;
  /**
   * id 新增时为空，修改时为非空
   */
  id?: string;
  /**
   * 最后修改人用户id
   */
  modifiedUserId?: number;
  /**
   * 最后修改人用户名
   */
  modifiedUserName?: string;
  /**
   * banner名称
   */
  name: string;
  /**
   * PC端图片上传
   */
  pcImg?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 开始时间
   */
  startTime?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 区分广告 还是活动
   */
  type: MarketBannerZoneType;
  /**
   * 微信小程序图片
   */
  wxMicroAppImg?: string;
  /** 长期有效 */
  noExpiration?: boolean;
};

export type BmsBannerBossDetailByIdDTO = {
  id: string;
  name: string;
  type?: string;
  bannerType: number;
  display: number;
  pcImg?: string;
  wxMicroAppImg?: string;
  startTime?: string;
  endTime?: string;
  hookType: number;
  hookContent?: string;
  remark?: string;
  sortOrder?: number;
  tenantId?: number;
  createUserId?: number;
  createUserName?: string;
  modifiedUserId?: number;
  modifiedUserName?: string;
  enable?: boolean;
  delete?: boolean;
  gmtCreate?: string;
  gmtModified?: string;
  effectiveStatus?: string;
  preset?: number;
  noExpiration?: boolean;
  /** 如果是商品详情，则需要回显id和name */
  marketGoodsSpuName?: string;
  /** 公司名称，用于回显供应商分销商城 */
  companyName?: string;
};

export type BmsBannerSortParams = {
  /**
   * 当前id集合
   */
  curIdList: Array<string>;
  /**
   * 主键
   */
  id?: string;
  /**
   * 后置id
   */
  nextId?: string;
  /**
   * 前置id
   */
  prevId?: string;
  /**
   * 1 广告 2 活动
   */
  type: MarketBannerZoneType;
};
