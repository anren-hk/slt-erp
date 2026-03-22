import type { CommonRecord } from '@slt/base-utils';
import type { CustomerTagVO } from '../boss/customer/manage.interface';
import type { CommonTableRequestParams } from '../common.types';

export enum MarketContentTargetType {
  '供应商' = 1,
  '平台商品' = 2,
}

export type BmsContentZoneBossPageParams = CommonTableRequestParams & {
  name?: string;
  targetType?: MarketContentTargetType;
};

export type BmsContentZoneBossPageVO = CommonRecord & {
  /**
   * 背景色
   */
  backgroundColor?: string;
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
   * 状态 1-启用 0-禁用
   */
  enable?: boolean;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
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
   * 内容专区名称
   */
  name?: string;
  /**
   * PC端图片
   */
  pcImg?: string;
  /**
   * 专区对象类型 1:供应商 2:平台商品
   */
  targetType?: number;
  /**
   * 专区对象类型描述
   */
  targetTypeDesc?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 微信小程序图片
   */
  wxImg?: string;
  /**
   * 专区详情数量
   */
  zoneDetailCount?: number;
};

export type BmsContentZoneBossGetByIdVO = CommonRecord & {
  /**
   * 背景色
   */
  backgroundColor?: string;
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
   * 状态 1-启用 0-禁用
   */
  enable?: boolean;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  id?: number;
  /**
   * 最后修改人用户id
   */
  modifiedUserId?: number;
  /**
   * 最后修改人用户名
   */
  modifiedUserName?: string;
  /**
   * 内容专区名称
   */
  name: string;
  /**
   * PC端图片
   */
  pcImg?: string;
  /**
   * 专区对象类型 1:供应商 2:平台商品
   */
  targetType: MarketContentTargetType;
  /**
   * 专区对象类型描述
   */
  targetTypeDesc?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 微信小程序图片
   */
  wxImg?: string;
  /**
   * 专区详情数量
   */
  zoneDetailCount?: number;
};

export type BmsContentZoneBossUpdateParams = CommonRecord & {
  /**
   * 背景色
   */
  backgroundColor?: string;
  /**
   * 主键
   */
  id: string;
  /**
   * 最后更新人id
   */
  modifiedUserId?: number;
  /**
   * 最后更新人名称
   */
  modifiedUserName?: string;
  /**
   * 内容专区名称
   */
  name?: string;
  /**
   * PC端图片
   */
  pcImg?: string;
  /**
   * 专区对象类型 1:供应商 2:平台商品
   */
  targetType?: number;
  /**
   * 微信小程序图片
   */
  wxImg?: string;
};

export type BmsContentZoneDetailBossPageSupplierParams =
  CommonTableRequestParams & {
    contentZoneId: string;
  };

export type BmsContentZoneDetailBossPageSupplierVO = {
  /**
   * 内容专区id
   */
  contentZoneId: string;
  id: string;
  /**
   * 排序值
   */
  sortOrder?: number;
  platformTagList?: Array<CustomerTagVO>;
  /**
   * 专区对象详情id
   */
  targetId: string;
  /**
   * 专区对象类型
   */
  targetType?: MarketContentTargetType;
  /**
   * 客户名称
   */
  tenantName?: string;
};

export type BmsContentZoneDetailBossSaveParams = CommonRecord & {
  /**
   * 内容专区id
   */
  contentZoneId: string;
  /**
   * 创建人用户id
   */
  createUserId?: string;
  /**
   * 创建人用户名
   */
  createUserName?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 最后修改人用户id
   */
  modifiedUserId?: string;
  /**
   * 最后修改人用户名
   */
  modifiedUserName?: string;
  /**
   * 专区对象详情id
   */
  targetIds: Array<string>;
  /**
   * 专区对象类型
   */
  targetType: MarketContentTargetType;
  /**
   * 租户id
   */
  tenantId?: string;
};

export type BmsContentZoneDetailBossSortParams = {
  /**
   * 当前id集合
   */
  curIdList: Array<string>;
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
  type: MarketContentTargetType;
};

export type BmsContentZoneDetailBossPageMarketParams =
  CommonTableRequestParams & {
    contentZoneId: string;
  };

export type BmsContentZoneDetailBossPageMarketVO = {
  /**
   * 所属分类id
   */
  categoryId?: string;
  /**
   * 所属分类名称
   */
  categoryName?: string;
  /**
   * 内容专区id
   */
  contentZoneId?: string;
  id: string;
  /**
   * isbn
   */
  isbn?: string;
  /**
   * 商品名称
   */
  platformDistributionSpuName?: string;
  /**
   * 被选品次数
   */
  selectedCount?: number;
  /**
   * 排序值
   */
  sortOrder?: number;
  /**
   * 商家标签
   */
  tagDTOList?: Array<CustomerTagVO>;
  /**
   * 专区对象详情id
   */
  targetId: string;
  /**
   * 专区对象类型 1:供应商 2:平台商品
   */
  targetType?: MarketContentTargetType;
  /**
   * 租户Id
   */
  tenantId?: string;
  /**
   * 租户名称
   */
  tenantName?: string;
};
