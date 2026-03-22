import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { PurchaseBillDetailDTO } from '@/pages/purchaseOrder/types';
import type { CommonRecord } from '@slt/base-utils';
import type { PriceCalculateType } from '@slt/biz-ui';
import type { BasicGoodsPageSkuDTO, BasicSubGoodsDTO } from '@slt/services';
import type { BillTypeEnum } from '@slt/utils';
export type CalculationPriceProps = {
  /**单据类型 */
  billType: BillTypeEnum;
  /**组合品与子商品关联字段 */
  parentFieldName: string;
  /** 是否开启管税 */
  openTaxRate?: boolean;
};

export type CalculationPricePurchaseProps = {
  calcSingleGoodsPrice: <T extends PurchaseBillDetailDTO>(
    row: T,
    changed: CommonRecord,
  ) => T[];
  calcBomGoodsPrice: <T extends PurchaseBillDetailDTO>(
    parentRow: T,
    list: T[],
    changed: CommonRecord,
  ) => T[];
  calcBomSubGoodsPrice: <T extends PurchaseBillDetailDTO>(
    row: T,
    list: T[],
    changed: CommonRecord,
  ) => T[];
  batchModifyCalcGoodsPrice: <T extends PurchaseBillDetailDTO>(obj: {
    dataSource: T[];
    name: string;
    value?: number;
    isExport?: boolean;
  }) => T[];
  calcPriceByFormula: <T extends CommonRecord>(
    skuIdList: string[],
    value: PriceCalculateType,
    list: T[],
    fieldName: string,
    warehouseId?: string,
    supplierId?: string,
  ) => Promise<T[]>;
  calcImportGoodsPrice: <T extends PurchaseBillDetailDTO>(
    dataSource: T[],
  ) => T[];
  /** 计算金额合计 */
  calcSummaryData: <T extends PurchaseBillDetailDTO>(
    list: T[],
  ) => PurchaseBillSummaryDataType;
  /** 保存时格式化商品列表参数 */
  formatGoodsListPriceParams: <T extends PurchaseBillDetailDTO>(
    list: T[],
  ) => T[];
  computeBoxNum: (
    purchaseQty?: string | number,
    boxSpecs?: string | number,
  ) => number | undefined;
  computePartNum: (
    purchaseQty?: string | number,
    boxNum?: string | number,
  ) => number | undefined;
  reCalculateBomAmountAndTax: <T extends PurchaseBillDetailDTO>(
    list: T[],
  ) => void;
};

export type CalculationPriceSaleProps = {
  calcSingleGoodsPrice: <T extends SaleBillDetailDTO>(
    row: T,
    changed: CommonRecord,
  ) => T[];
  calcBomGoodsPrice: <T extends SaleBillDetailDTO>(
    row: T,
    list: T[],
    changed: CommonRecord,
  ) => T[];
  calcBomSubGoodsPrice: <T extends SaleBillDetailDTO>(
    row: T,
    list: T[],
    changed: CommonRecord,
  ) => T[];
  batchModifyCalcGoodsPrice: <T extends SaleBillDetailDTO>(
    dataSource: T[],
    name: string,
    value?: number,
  ) => T[];
  reCalcAllGoodsPrice: <T extends SaleBillDetailDTO>(goodsList: T[]) => T[];
  /** 计算金额合计 */
  calcSummaryData: <T extends SaleBillDetailDTO>(
    list: T[],
  ) => SalesBillSummaryDataType;
  /** 保存时格式化商品列表参数 */
  formatGoodsListPriceParams: <T extends SaleBillDetailDTO>(list: T[]) => T[];
  calcPriceByFormula: <T extends CommonRecord>(
    skuIdList: string[],
    value: PriceCalculateType,
    list: T[],
    fieldName: string,
    warehouseId?: string,
    supplierId?: string,
    customerId?: string,
  ) => Promise<T[]>;
};

/** 单据添加商品时原始商品字段 */
export type OriginalSelectedGoodsDTO = BasicGoodsPageSkuDTO & {
  /** 组合品子商品列表 */
  subGoodsList?: BasicSubGoodsDTO[];
  /** 组合品子商品列表 */
  detailList?: BasicSubGoodsDTO[];
  /** 组合品子商品列表 */
  combinationDetailList?: BasicSubGoodsDTO[];
};

export type PurchaseBillSummaryDataType = {
  /** 折前金额|含税金额 */
  totalAmount?: number | string;
  /** 折后金额|折后含税金额 */
  discountTotalAmount?: number | string;
  /** 数量 */
  purchaseQty?: number | string;
  /** 折后不含税金额 */
  taxDiscountTotalAmount?: number | string;
  /** 税额合计 */
  taxAmount?: number | string;
  weight: number | string;
  totalWeight: number | string;
};

export type SalesBillSummaryDataType = {
  /** 数量 */
  saleQty: number | string;
  /** 优惠分摊金额 */
  discountAmount: number | string;
  /** 折前金额|含税金额 */
  totalAmount?: number | string;
  /** 折后金额|折后含税金额 */
  discountTotalAmount?: number | string;
  /** 折后不含税金额 */
  taxDiscountTotalAmount?: number | string;
  /** 税额 */
  taxAmount?: number | string;
};
