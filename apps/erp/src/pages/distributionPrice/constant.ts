import { GoodsSkuDistributionType } from '@/components/biz';

export enum DistributionPriceTabKey {
  /** 分销特殊价 */
  分销特殊价 = '1',
  /** 分销等级价 */
  分销等级价 = '2',
}

export const initialValue = {
  basicPrice: undefined,
  percentage: 100,
  operator: 1,
  fixedValue: 0,
};
export enum DistributionType {
  /**自有商品 */
  Self = 1,
  /**代发商品 */
  Other = 2,
}

export const DistributionTypeText: {
  [key in DistributionType]: string;
} = {
  [DistributionType.Self]: '自',
  [DistributionType.Other]: '代',
};

export const DistributionTypeColor: {
  [key in DistributionType]: string;
} = {
  [DistributionType.Self]: 'cyan',
  [DistributionType.Other]: 'blue',
};

export const customLabel = '固定值';

/**默认3-乘法 */
export const firstCalculateTypeValue = 3;

export const goodsSourceOptions = [
  {
    label: '自有商品',
    value: GoodsSkuDistributionType['商品'],
  },
  {
    label: '分销商品',
    value: GoodsSkuDistributionType['分销'],
  },

  {
    label: '自有组合',
    value: GoodsSkuDistributionType['组合'],
  },
  {
    label: '分销组合',
    value: GoodsSkuDistributionType['分销组合'],
  },
];

export const userExportConfigs = [
  {
    exportColumn: 'customerNo',
    exportShowName: '客户编码',
  },
  {
    exportColumn: 'customerName',
    exportShowName: '客户名称',
  },
  {
    exportColumn: 'supplierNo',
    exportShowName: '供应商编码',
  },
  {
    exportColumn: 'supplierName',
    exportShowName: '供应商名称',
  },

  {
    exportColumn: 'goodsNo',
    exportShowName: '商品编码',
  },
  {
    exportColumn: 'goodsName',
    exportShowName: '商品名称',
  },
  {
    exportColumn: 'skuNo',
    exportShowName: '规格编码',
  },
  {
    exportColumn: 'skuName',
    exportShowName: '规格名称',
  },
  {
    exportColumn: 'specialPrice',
    exportShowName: '特殊价',
  },
  {
    exportColumn: 'specialDiscount',
    exportShowName: '特殊折扣',
  },
];
