/** 进销存报表列表，查询条件 */
export type StockInventoryReportPageQueryParams = {
  /**
   * 维度类型
   * true:规格+仓库维度 false：规格维度
   */
  separateWarehouse?: boolean;
  billDateTime?: string[];
  /**
   * 结束时间
   */
  billDateTimeEnd: string;
  /**
   * 开始时间
   */
  billDateTimeStart: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billTypeList?: string[];
  /**
   * 业务类型 list
   */
  businessTypeList?: string[];
  /**
   * 规格id list
   */
  skuIdList?: string[];
  /**
   * 仓库id list
   */
  warehouseIdList: string[];
  /** 商品状态 */
  enable?: boolean;
  goodsSpuIdList?: string[];
  warehouseCategoryId: string;
  warehouseType: number;
};

export interface StockInventoryReportPageQueryDTO {
  /**
   * 调价金额
   */
  adjustPriceAmount: string;
  /**
   * 期末库存余量
   */
  afterStock: string;
  /**
   * 期末库存余额
   */
  afterStockBalance: string;
  /**
   * 此前库存余量
   */
  beforeStock: string;
  /**
   * 此前库存余额
   */
  beforeStockBalance: string;
  /**
   * 规格名称
   */
  goodsSkuName: string;
  /**
   * 规格编码
   */
  goodsSkuNo: string;
  /**
   * 商品名称
   */
  goodsSpuName: string;
  /**
   * 商品编码
   */
  goodsSpuNo: string;
  /**
   * 图片
   */
  image: string;
  /**
   * 报溢-金额
   */
  lossSpillInAmount: string;
  /**
   * 报溢-数量
   */
  lossSpillInCount: string;
  /**
   * 报损-金额
   */
  lossSpillOutAmount: string;
  /**
   * 报损-数量
   */
  lossSpillOutCount: string;
  /**
   * 其他入库金额
   */
  otherInAmount: string;
  /**
   * 其他入库数量
   */
  otherInCount: string;
  /**
   * 其他出库金额
   */
  otherOutAmount: string;
  /**
   * 其他出库数量
   */
  otherOutCount: string;
  /**
   * 采购入库金额
   */
  purchaseInAmount: string;
  /**
   * 采购入库数量
   */
  purchaseInCount: string;
  /**
   * 采购退货金额
   */
  purchaseReturnAmount: string;
  /**
   * 采购退货数量
   */
  purchaseReturnCount: string;
  /**
   * 销售出库-金额
   */
  saleOutAmount: string;
  /**
   * 销售出库-数量
   */
  saleOutCount: string;
  /**
   * 销售退货金额
   */
  saleReturnAmount: string;
  /**
   * 销售退货-数量
   */
  saleReturnCount: string;
  /**
   * 规格id
   */
  skuId: string;
  /**
   * 商品id
   */
  spuId: string;
  /**
   * 调拨入库金额
   */
  transferInAmount: string;
  /**
   * 调拨入库数量
   */
  transferInCount: string;
  /**
   * 调拨出库金额
   */
  transferOutAmount: string;
  /**
   * 调拨出库数量
   */
  transferOutCount: string;
  /**
   * 唯一主键
   */
  uniqueId: string;
  /**
   * 仓库id
   */
  warehouseId: string;
  /**
   * 仓库名称
   */
  warehouseName: string;
}

/** 出入库明细列表，查询条件 */
export type StockInventoryDetailPageQueryParams = {
  /**
   * 结束时间
   */
  billDateTimeEnd: string;
  /**
   * 开始时间
   */
  billDateTimeStart: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billTypeList?: string[];
  /**
   * 业务类型 list
   */
  businessTypeList?: string[];
  /**
   * 规格id list
   */
  skuIdList?: string[];
  /**
   * 仓库id list
   */
  warehouseIdList: string[];
};
export interface StockInventoryDetailPageQueryDTO {
  /**
   * 库存余量
   */
  afterStock: number;
  /**
   * 库存余额
   */
  afterStockBalance: number;
  /**
   * 此前库存余量
   */
  beforeStock: number;
  /**
   * 此前库存余额
   */
  beforeStockBalance: number;
  /**
   * 成本单价
   */
  cost: number;
  /**
   * 规格名称
   */
  goodsSkuName: string;
  /**
   * 规格编码
   */
  goodsSkuNo: string;
  /**
   * 商品名称
   */
  goodsSpuName: string;
  /**
   * 商品编码
   */
  goodsSpuNo: string;
  /**
   * 规格id
   */
  skuId: string;
  /**
   * 商品id
   */
  spuId: string;
  /**
   * 出入库金额
   */
  stockAmount: number;
  /**
   * 出入库数量
   */
  stockNum: number;
  /**
   * 主键
   */
  uniqueId: string;
  /**
   * 仓库id
   */
  warehouseId: string;
  /**
   * 仓库名字
   */
  warehouseName: string;
}
