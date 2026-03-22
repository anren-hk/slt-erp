import type { CommonBillStatusType } from '@slt/utils';

/**新增盘点商品明细数据类型 */
export type InventoryCheckGoodsDetailDTO = {
  /**商品id */
  id: string;
  /**uid */
  uid: string;
  /**规格id */
  skuId: string;
  /**规格编码 */
  skuCode: string;
  /**规格名称 */
  goodsSkuName: string;
  /**商品id */
  goodsId: string;
  /**商品编码 */
  goodsCode: string;
  /**商品名称 */
  goodsName: string;
  /**实际库存 */
  actualStock: number;
  /**盘点数量 */
  num: number;
  /**盈亏数量 */
  stockDifference: number;
  /**备注 */
  remark?: string;
};

/**库存盘点列表 */
export type InventoryCheckListDetail = {
  /** 单据id */
  id: string;

  /** 单据编号 */
  billNo: string;

  /** 单据类型 */
  billType: string;

  /** 单据类型文本 */
  billTypeText: string;

  /** 业务类型 */
  businessType: string;

  /** 业务类型文本 */
  businessTypeText: string;

  /** 单据日期时间 */
  billDateTime: string;

  /** 单据状态 (1表示草稿) */
  billStatus: CommonBillStatusType;

  /** 单据状态文本 */
  billStatusText: string;

  /** 总数量 */
  totalNum: string;

  /** 总库存差异 */
  totalStockDifference: string;

  /** 单据创建类型  */
  billCreateType: number;

  /** 单据创建类型文本 */
  billCreateTypeText: string;

  /** 仓库id */
  warehouseId?: string;

  /** 仓库名称 */
  warehouseName?: string;

  /** 盘点人id */
  takeUserId?: string;

  /** 盘点人名称 */
  takeUserName?: string;

  /** 部门id */
  departmentId?: string;

  /** 部门名称 */
  departmentName?: string;

  /** 所属部门id */
  wholeDepartmentId?: string[];

  /** 备注 */
  remark?: string;

  /** 创建用户id */
  createUserId?: string;

  /** 创建用户名称 */
  createUserName?: string;

  /** 创建时间 */
  gmtCreate?: string;

  /** 修改时间 */
  gmtModified?: string;
};

/**创建盘点单请求参数 */
export type stockTakeCreateParams = {
  billNo: string;
  businessType: number;
  billDateTime?: string;
  billStatus: number;
  autoCreateStatus?: number;
  warehouseId: string;
  takeUserId?: string;
  departmentId?: string;
  remark?: string;
  stockTakeDetailList: StockTakeDetailList[];
};

/**盘点商品详情 */
export type StockTakeDetailList = {
  goodsId: string;
  skuId: string;
  actualStock: string;
  num: number;
  stockDifference: string;
  remark: string;
  handWriteCostPrice?: number;
};

/**商品实际库存返货类型 */
export type StockInventoryInfoQuerySkuInventoryDTO = {
  skuId: string;
  stock: number;
  warehouseId: string;
};
