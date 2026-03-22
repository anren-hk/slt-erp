/**
 * 新增基本信息
 */
export type GoodsPriceAdjustmentAddFormType = {
  /**
   * 单据id
   */
  id?: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据时间
   */
  billDateTime?: string;
  /**
   * 仓库id
   */
  warehouseId?: string;
  /**
   * 业务员id
   */
  salesManId?: number;
  /**
   * 部门id
   */
  departmentId?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 单据状态 1:草稿，2:确认
   */
  billStatus?: number;
  /**
   * 单据类型
   */
  billType?: string;
  /**
   * 业务类型
   */
  businessType?: string;
};

/**
 * 商品明细
 */
export type AdjustPriceBillDetailBO = {
  /**
   * 商品行号
   */
  rowId?: number;
  /**
   * 商品编码
   */
  goodsCode?: string;
  /**
   * 商品名称
   */
  goodsName?: string;
  /**
   * 规格编码
   */
  skuCode?: string;
  /**
   * 规格名称
   */
  skuName?: string;
  /**
   * 调整后成本单价
   */
  adjustCostAmount?: number;
  /**
   * 调整前成本单价
   */
  originalCostAmount?: number;
  /**
   * 备注
   */
  remark?: string;
};

/**
 * 调价列表
 */

export type GoodsPriceAdjustmentListType = {
  id?: string;
  billNo?: string;
  billType?: string;
  billTypeText?: string;
  businessType?: string;
  businessTypeText?: string;
  billDateTime?: string;
  billStatus?: number;
  billStatusText?: string;
  warehouseId?: string;
  warehouseName?: string;
  salesManId?: string;
  salesManName?: string;
  departmentId?: string;
  departmentName?: string;
  wholeDepartmentId?: string[];
  createUserId?: string;
  createUserName?: string;
  modifiedUserId?: string;
  modifiedUserName?: string;
  gmtCreate?: string;
  gmtModified?: string;
  remark?: string;
};

export type AdjustPriceBillListType = {
  page: string;
  pageSize?: string;
  billNo?: string;
  billDateTimeStart?: string;
  billDateTimeEnd?: string;
  warehouseIdList?: string;
  billStatus?: number;
  salesManId?: boolean;
  skuIdList?: string[];
  remark?: string;
};

export type AdjustPriceBillCheckCreateOrUpdateParams = {
  adjustPriceBillDetailVOList: AdjustPriceBillDetailBO[];
};

export type AdjustPriceBillDetailType = GoodsPriceAdjustmentListType & {
  adjustPriceBillDetailVOList: AdjustPriceBillDetailBO[];
};
