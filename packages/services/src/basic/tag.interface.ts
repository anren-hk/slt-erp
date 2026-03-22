import type { CommonRecord } from '@slt/base-utils';

export type BasicTagSaveParams = {
  /** 分享对账单需要的参数 */
  tenantId?: string;
  tagName?: string;
  /** 标签类型 */
  tagType: BasicTagType;
  /** 更新的数据id */
  id?: number | string;
} & CommonRecord;

export type CommonTagDTO = {
  /** 订单标签id */
  id: string;
  /** 订单标签名称 */
  tagName: string;
};

/** 系统标签公共请求参数 */
export type SystemTagCommonQuery = {
  tagName?: string;
  getAll?: boolean;
};

/** 系统标签公共响应参数 */
export type SystemTagCommonVO = {
  systemTags: CommonTagDTO[];
  customTags: CommonTagDTO[];
};

export type BasicTagBatchEnableParams = {
  isEnable: number;
  ids: string;
};

export enum BasicTagType {
  '官方标签' = '1',
  '供应商标签' = '2',
  '客户标签' = '3',
  '租户标签' = '4',
  '订单标签' = '5',
  /** 租户自定义商品标签 */
  '商品标签' = '6',
  '系统商品标签' = '10',
  '平台标签' = '7',
  '组合标签' = '8',
  '对账标签' = '9',
}

export type BasicTagCustomerManageUpdateTagsParams = {
  /** 列表idList */
  idList: Array<string>;
  /** 标签idList */
  tagIdList: Array<string>;
  /** 1. 批量添加勾选标签；2. 批量移除勾选标签 */
  optType: 1 | 2;
  tagType: BasicTagType;
};

export type BasicTagVO = {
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
   * 是否启用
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
  /**
   * 主键
   */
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
   * 标签名称
   */
  tagName: string;
  /**
   * 标签类型
   */
  tagType?: number;
  /**
   * 租户id
   */
  tenantId?: number;
};

export type BasicTagListEnableParams = {
  /**
   * 标签名称
   */
  tagName?: string;
  /**
   * 标签类型
   */
  tagType: BasicTagType;
  /**
   * 租户id
   */
  tenantId?: number;
  enable?: boolean;
};

export type BasicTagListIgnoreTenantQueryParams = {
  /**
   * 是否启用
   */
  enable?: boolean;
  /**
   * 标签名称
   */
  tagName?: string;
  /**
   * 标签类型
   */
  tagType: BasicTagType;
  /**
   * 租户id
   */
  tenantId?: number;
};
