import { ExportBusinessType } from '@slt/biz-ui';
import { SalesStatisticsDimensionType } from './types';

/** 不同统计维度对应tableId */
export const STATISTICS_TABLE_ID_MAP = {
  [SalesStatisticsDimensionType.商品]: 'salesGrossProfitStatisticsByGood',
  [SalesStatisticsDimensionType.客户]: 'salesGrossProfitStatisticsByCustomer',
  [SalesStatisticsDimensionType.店铺]: 'salesGrossProfitStatisticsByShop',
  [SalesStatisticsDimensionType.单据]: 'salesGrossProfitStatisticsByBill',
};

export const exportBusinessTypeMap = {
  [SalesStatisticsDimensionType.商品]:
    ExportBusinessType.销售毛利统计按商品导出,
  [SalesStatisticsDimensionType.客户]:
    ExportBusinessType.销售毛利统计按客户导出,
  [SalesStatisticsDimensionType.店铺]:
    ExportBusinessType.销售毛利统计按店铺导出,
  [SalesStatisticsDimensionType.单据]:
    ExportBusinessType.销售毛利统计按单据导出,
};

export const bomStatisticsTypeTips = [
  '1、当【是否组合品=全部】且【组合统计方式=按组合品统计】时，统计全部销售数据（即普通商品+组合品的销售数据，组合品按组合整体计算销售数据及展示）',
  '2、当【是否组合品=全部】且【组合统计方式=拆分为子商品统计】时，统计全部销售数据（即普通商品+组合品的销售数据，组合品按单品算，并且不单独展示）',
  '3、当【是否组合品=仅普通商品】时，组合统计方式筛选条件无效，只统计普通商品的销售数据（不包含组合品明细单品的统计数据）',
  '4、当【是否组合品=仅组合品】且【组合统计方式=按组合品统计】时，只统计组合品的销售数据（组合品按组合整体计算销售数据及展示）',
  '5、当【是否组合品=仅组合品】且【组合统计方式=拆分为子商品统计】时，只统计组合品的销售数据（组合品按单品计算销售数据及展示）',
];

export const bomListTips = [
  '1、当【是否组合品=全部】时，统计全部销售数据（即普通商品+组合品的销售数据）',
  '2、当【是否组合品=仅普通商品】时，只统计普通商品的销售数据（不包含组合品明细单品的统计数据）',
  '3、当【是否组合品=仅组合品】时，只统计组合品的销售数据',
];
