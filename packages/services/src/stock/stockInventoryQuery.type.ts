//规格维度

import type { CommonSelectEnum, WarehouseTypeEnum } from '@slt/utils';

/**规格维度查询参数 */
export type SpecificationDimensionParams = {
  /**展示维度 1 : 商品维度 2 : 规格维度 */
  dimension: number;
  /**页码 */
  page?: number;
  /**页码数量 */
  pageSize?: number;
  /**是否分仓查询 */
  separateWarehouse?: boolean;
  /**仓库id */
  warehouseId?: string;
  /**规格idList */
  goodsSkuNoList?: string[];
  /**商品编码List */
  goodsSpuNoList?: string[];
  /**是否模糊匹配 1 代表 模糊 0 代表精确 */
  spuNoVagueType?: number;
  /**商品名称 */
  goodsSpuName?: string;
  /**商品状态 */
  enable?: boolean;
  /**实际库存最小值 */
  stockMin?: number;
  /**实际库存最大值 */
  stockMax?: number;
  /**可销售库存最小值 */
  availableStockMin?: number;
  /**可销售库存最大值 */
  availableStockMax?: number;
  /**租户id */
  tenantId?: number;
  /**是否模糊匹配 1 代表 模糊 0 代表精确 */
  goodsSkuNoVagueType?: number;
  goodsSpuNoVagueType?: number;
  /**定价最小值 */
  priceMin?: number;
  /**定价最大值 */
  priceMax?: number;
  /**出版社 */
  publisherIdList?: string[];
  warehouseIdInfo?: SelectTypeDTO[];
  /**仓库id */
  warehouseIdList?: string[];
  /**商品id */
  goodsSkuIdList?: CommonSelectEnum<string>[] | string[];
  warehouseType?: WarehouseTypeEnum;
  warehouseStatus?: 1 | 0;
  warehouseCategoryId?: string;
};

/**规格维度table表list */
export type SpecificationDimensionTableListDTO = {
  /**
   * 可发占用
   */
  bindDeliverNum?: number;
  /**
   * 可销占用
   */
  bindSaleNum?: number;
  /**
   * 可发货库存
   */
  canDeliverStock?: number;
  /**
   * 可销售库存
   */
  canSaleStock?: number;
  /**
   * 成本均价
   */
  costAmount?: number;
  /**
   * 商品状态 是否启用
   */
  enable?: boolean;
  /**
   * 规格名称
   */
  goodsSkuName?: string;
  /**
   * 规格编码
   */
  goodsSkuNo?: string;
  /**
   * 商品名称
   */
  goodsSpuName?: string;
  /**
   * 商品编码
   */
  goodsSpuNo?: string;
  /**
   * 图片
   */
  image?: string;
  /**
   * 规格id
   */
  skuId?: number;
  /**
   * 商品id
   */
  spuId?: number;
  /**
   * 实际库存
   */
  stock?: number;
  /**
   * 库存金额
   */
  totalAmount?: number;
  /**
   * 仓库id
   */
  warehouseId?: string;
  /**
   * 仓库名称
   */
  warehouseName?: string;
  /**
   * 横向库存返回的仓库对应的库存
   */
  warehouseModeDataList?: WarehouseModeDataListType[];
  /**
   * 动态列的展示数据
   */
  [key: string]: any;
};

export type WarehouseModeDataListType = {
  /**
   * 仓库id
   */
  warehouseId: string;
  /**
   * 仓库名字
   */
  warehouseName: string;
  /**
   * 实际库存
   */
  stock: number;
  /**
   * 成本均价
   */
  costAmount: number;
  /**
   * 可销售库存
   */
  canSaleStock: number;
  /**
   * 可发货库存
   */
  canDeliverStock: number;
  /**
   * 动态列
   */
  [key: string]: any;
};

export type SummarySalesData = {
  /** 昨日销量 */
  yesterdaySales?: number;
  /** 周销量 */
  weekSales?: number;
  /** 月销量 */
  monthSales?: number;
  /** 昨日退货量 */
  yesterdayReturn?: number;
  /** 周退货量 */
  weekReturn?: number;
  /** 月退货量 */
  monthReturn?: number;
  /**采购在途 */
  stockPurchaseWayBalance?: number;
  /**调拨在途 */
  stockTransferWayBalance?: number;
  /**撤退在途 */
  stockReturnWayBalance?: number;
  /**90天销量 */
  salesNinetyDay?: number;
  /**总销量 */
  salesTotal?: number;
  /**90天退货量 */
  returnNinetyDay?: number;
  /**总退货量 */
  returnTotal?: number;
  /**昨日销量 */
  salesOneDay?: number;
  /**7天销量 */
  salesSevenDay?: number;
  /**30天销量 */
  salesThirtyDay?: number;
  /**昨日退货量 */
  returnOneDay?: number;
  /**7天退货量 */
  returnSevenDay?: number;
  /**30天退货量 */
  returnThirtyDay?: number;
  /**横向库存分组合计 */
  warehouseModeDataList?: WarehouseModeDataListType[];
};

/**合计返回结构 */
export type InventoryInfoTotalDataDTO = {
  totalStock?: number;
  totalPageAmount?: number;
  totalCanSaleStock?: number;
  totalCanDeliveryStock?: number;
} & SummarySalesData;

export type SummaryDataType = {
  /** 实际库存总数量 */
  stock?: number;
  /** 库存总金额 */
  totalAmount?: number;
  /** 可销售库存总额 */
  canSaleStock?: number;
  /** 可发货库存总额 */
  canDeliverStock?: number;
} & SummarySalesData;

/**
 *

实际库存变动请求参数
 */
export type InventoryBusinessStockParams = {
  billDateTime?: string[];
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billTypeList?: string[];
  /**
   * 业务类型
   */
  businessTypeList?: string[];
  /**
   * 结束时间
   */
  endTime?: string;
  isQueryOpening?: boolean;
  page?: number;
  pageSize?: number;
  /**
   * 店铺id
   */
  shopId?: number;
  /**
   * 规格id
   */
  skuIdList?: string[];
  /**
   * 开始时间
   */
  startTime?: string;
  /**
   * 仓库id
   */
  warehouseId?: string;
};

export type InventoryBusinessChangeVO = {
  /**
   * 库存余量
   */
  afterQty?: number;
  /**
   * 库存余额
   */
  afterTotalAmount?: number;
  /**
   * 单据时间
   */
  billDateTime?: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型名
   */
  billTypeName?: string;
  /**
   * 业务类型名
   */
  businessTypeName?: string;
  /**
   * 成本单价
   */
  currentCostAmount?: number;
  /**
   * 移动数量
   */
  currentQty?: number;
  /**
   * 出入库金额
   */
  currentTotalAmount?: number;
  /**
   * 移动方向
   */
  direction?: number;
  /**
   * 仓库名
   */
  warehouseName?: string;
  /**移动方向 */
  directionDesc?: string;
};

export type InventoryChangeBeforeDataDTO = {
  /**
   * 此前库存余额
   */
  beforeBalanceTotal?: number;
  /**
   * 此前库存余量
   */
  beforeStockTotal?: number;
};

export type InventoryChangeTotalDataDTO = {
  /**
   * 出入库总金额
   */
  queryTotalAmount?: number;
  /**
   * 出入库总数量
   */
  queryTotalQty?: number;
};

export type SaleDetailListParams = {
  admin?: boolean;
  ip?: string;
  mobile?: string;
  /**
   * 未付款订单的单据id列表
   */
  noPayBillIdList?: string[];
  page?: number;
  pageSize?: number;
  requestTime?: number;
  showName?: string;
  /**
   * 规格id
   */
  skuId?: number;
  tenantId?: number;
  tenantName?: string;
  tenantType?: number;
  test?: boolean;
  userId?: number;
  /**
   * 仓库id
   */
  warehouseId?: number;
};

export type StockSaleDetailVO = {
  /**
   * 单据时间
   */
  billDateTime?: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billType?: string;
  billTypeName?: string;
  /**
   * 业务类型
   */
  businessType?: string;
  businessTypeName?: string;
  /**
   * 移动方向
   */
  direction?: number;
  directionDesc?: string;
  /**
   * 库存移动数量
   */
  stockNum?: number;
  /**
   * 仓库
   */
  warehouseId?: number;
  warehouseName?: string;
};

export type DeliverDetailListParams = {
  page?: number;
  pageSize?: number;
  /**
   * 规格id
   */
  skuId?: string;
  /**
   * 仓库id
   */
  warehouseId?: string;
};

export type StockDeliverDetailVO = {
  /**
   * 移动方向
   */
  direction?: number;
  directionDesc?: string;
  /**
   * 线上交易单号
   */
  extOriginalId?: string;
  /**
   * 下单时间
   */
  gmtCreate?: string;
  /**
   * 订单状态
   */
  orderStatus?: number;
  orderStatusDesc?: string;
  /**
   * 内部订单号
   */
  saleOrderId?: number;
  /**
   * 店铺ID
   */
  shopId?: number;
  shopName?: string;
  /**
   * 原始订单号
   */
  sourceExtOriginalId?: string;
  /**
   * 库存数量
   */
  stockNum?: number;
  /**
   * 仓库名字
   */
  warehouseName?: string;
  [property: string]: any;
};

export type SelectTypeDTO = {
  key: string;
  valueList: string;
  label: string;
  value: string;
  extra: string;
};
