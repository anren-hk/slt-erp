/** 商城扣费设置页面，请求参数data */
export type RequestBasicMallDeductionQueryData = {
  /** 店铺id */
  shopId?: string;
  /** 类目名称 */
  categoryName?: string;
  /**
   * 是否维护
   * 0:未维护
   * 1:已维护
   */
  rateStatus?: 0 | 1;
  page: number;
  pageSize: number;
};
/** 商城扣费设置页面，table数据字段 */
export type ResponseMallDeductionData = {
  id: string;
  /** 店铺id */
  shopId: number;
  /** 店铺名称 */
  shopName: string;
  /** 平台类型 */
  platformType: number;
  /** 平台logo */
  platformLogoUrl: string;
  /** 平台描述 */
  platformTypeDesc: string;
  /** 类目名称 */
  categoryName: string;
  /** 类目id */
  categoryId: string;
  /** 平台扣点 */
  chargeRate: string;
  /** 更新时间 */
  gmtModified: string;
  /** 创建时间 */
  gmtCreate: string;
  /** 更新人 */
  modifiedUserName: string;
  /** 更新人id */
  modifiedUserId: string;
  /** 外部店铺id */
  extShopId: string;
};

/** 修改平台扣点请求参数 */
export type RequestUpdatePlatformDeductionData = {
  /** 单个设置扣点时传 */
  id?: string;
  /** 批量时传 */
  ids?: string[];
  /** 平台扣点 */
  chargeRate: string;
};
