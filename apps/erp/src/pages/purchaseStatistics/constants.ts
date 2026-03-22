import { ExportBusinessType } from '@slt/biz-ui';
import { PurchaseStatisticsDimensionType } from './types';
/** 不同统计维度对应tableId */
export const STATISTICS_TABLE_ID_MAP = {
  [PurchaseStatisticsDimensionType.规格]: 'purchaseCollectStatisticsByGood',
  [PurchaseStatisticsDimensionType.供应商]:
    'purchaseCollectStatisticsByCustomer',
  [PurchaseStatisticsDimensionType.仓库]: 'purchaseCollectStatisticsByShop',
  [PurchaseStatisticsDimensionType.单据]: 'purchaseCollectStatisticsByBill',
};

export const exportBusinessTypeMap = {
  [PurchaseStatisticsDimensionType.规格]:
    ExportBusinessType['采购报表汇总导出-规格维度'],
  [PurchaseStatisticsDimensionType.供应商]:
    ExportBusinessType['采购报表汇总导出-供应商维度'],
  [PurchaseStatisticsDimensionType.仓库]:
    ExportBusinessType['采购报表汇总导出-仓库维度'],
  [PurchaseStatisticsDimensionType.单据]:
    ExportBusinessType['采购汇总统计-单据维度'],
};

/**特殊树节点，-1：全部、-2：未分类 */
export const specialTreeNode = ['-1', '-2'];
