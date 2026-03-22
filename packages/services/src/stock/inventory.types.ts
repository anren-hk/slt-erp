import type { CommonTableRequestParams } from '../common.types';

export type StockInventoryOpeningListQueryParams = CommonTableRequestParams & {
  /**
   * 展示维度 1 : 商品维度 2 : 规格维度
   */
  dimension: number;
  /**
   * 商品状态
   */
  enable?: boolean;
  /**
   * 规格名称
   */
  goodsSkuName?: string;
  /**
   * 规格编码
   */
  goodsSkuNoList?: string[];
  /**
   * 商品名称
   */
  goodsSpuName?: string;
  /**
   * 商品编码
   */
  goodsSpuNoList?: string[];
  /**
   * 有无库存
   */
  hasInventory?: boolean;
  /**
   * 是否模糊匹配 1 代表 模糊 0 代表精确
   */
  skuNoVagueType?: number;
  /**
   * 是否模糊匹配 1 代表 模糊 0 代表精确
   */
  spuNoVagueType?: number;
  /**
   * 仓库id
   */
  warehouseId?: string;
};

export type InventoryOpeningVO = {
  id?: string;
  /**
   * 库存金额
   */
  amount?: number;
  /**
   * 成本单价
   */
  cost?: number;
  /**
   * 商品状态 是否启用
   */
  enable?: boolean;
  /**
   * 规格skuId
   */
  goodsSkuId?: string;
  /**
   * 规格名称
   */
  goodsSkuName?: string;
  /**
   * 规格编码
   */
  goodsSkuNo?: string;
  /**
   * 商品spuId
   */
  goodsSpuId?: string;
  /**
   * 商品名称
   */
  goodsSpuName?: string;
  /**
   * 商品编码
   */
  goodsSpuNo?: string;
  /**
   * 数量
   */
  number?: number;
  /**
   * 租户id
   */
  tenantId?: string;
  /**
   * 仓库id
   */
  warehouseId?: string;
  /**
   * 仓库名称
   */
  warehouseName?: string;
  /**
   * 仓库编码
   */
  warehouseNo?: string;
};

export type StockInventoryOpeningDetailParams = {
  id: string;
};

export type InventoryOpeningDetailVO = {
  detailSkuList?: InventoryOpeningDetailSkuVO[];
  /**
   * 仓库下规格库存数量
   */
  numberInWareHouse?: number;
  /**
   * 仓库id
   */
  warehouseId: string;
  /**
   * 仓库名称
   */
  warehouseName?: string;
  /**
   * 仓库编码
   */
  warehouseNo?: string;
};

export type InventoryOpeningDetailSkuVO = {
  /**
   * 成本单价
   */
  cost?: number;
  /**
   * 规格skuId
   */
  goodsSkuId?: string;
  /**
   * 规格名称
   */
  goodsSkuName?: string;
  /**
   * 规格编码
   */
  goodsSkuNo?: string;
  /**
   * 数量
   */
  number?: number;
};

export type StockInventoryOpeningUpdateParams = {
  /**
   * 期初库存成本
   */
  cost?: number;
  /**
   * 商品skuId
   */
  goodsSkuId: string;
  /**
   * 期初库存数量
   */
  number?: number;
  /**
   * 仓库id
   */
  warehouseId: string;
};

export type InventoryOpeningUpdateFailVO = {
  /**
   * 建议
   */
  advice?: string;
  /**
   * 建议修改的期初库存
   */
  adviceNumber?: number;
  /**
   * 规格skuId
   */
  goodsSkuId?: string;
  /**
   * 规格名称
   */
  goodsSkuName?: string;
  /**
   * 规格编码
   */
  goodsSkuNo?: string;
  /**
   * 仓库id
   */
  wareHouseId?: string;
  /**
   * 仓库名称
   */
  wareHouseName?: string;
  /**
   * 仓库编码
   */
  wareHouseNo?: string;
};

export type StockInventoryOpeningTotalDataVO = {
  /** 数量 */
  numberTotal: number;
  /** 库存金额 */
  amountTotal: number;
};

export type StockInventoryOpeningImportParams = {
  fileUrl: string;
  fileName?: string;
};

export type RecalculationTaskManualDTO = {
  /** 手工重算序列号 */
  seq: string;
  /** 重算任务总数 */
  totalTaskNum: number;
  /** 失败原因 */
  failReason?: string;
  /** 创建核算任务成功/失败 */
  success?: boolean;
};

export type RecalculationTaskQueryProgressParams = {
  tenantId: number;
  seq: string;
};
