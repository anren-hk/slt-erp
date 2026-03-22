import type { CommonRecord } from '@slt/base-utils';

/**
 * 组合品展开的table类型
 */
export type ExpandTableColumnType = {
  id: string;
  sourceSkuId: string;
  goodsNo?: string;
  goodsName?: string;
  goodsSkuNo?: string;
  goodsSkuName?: string;
  supplierName?: string;
  goodsNum?: number;
  unitPrice?: number;
  amount?: number;
  apportionmentRatio?: number;
  gift?: number;
  spuEnable?: number;
  stock?: number;
  children?: Array<CommonRecord>;
};

/**
 * 所有的组合品全部展开返回的数据格式
 */
export type ExpandAllTableColumnType = {
  id: string;
  goodsNo: string;
  goodsName: string;
  barcode: string;
  printType: number;
  distributionType: number;
  mainUrl: string;
  gmtCreate: string;
  createSource: number;
  createSourceName: string;
  enable: number;
  createName: string;
  saleStockNum: number;
  printTypeDesc?: string;
  realStockNum?: number;
  orderDisplayTypeDesc?: string;
  extensionPriceList?: { extensionKey?: string; extensionValue?: string }[];
  tagList?: { id?: string; name?: string }[];
  resourceName?: string;
  combinationDetailVOList: ExpandTableColumnType[];
};
