import { getBillTypeOptions, getBusinessDataByBillData } from '@/utils/bill';
import { BillBusinessType } from '@slt/utils';

/** 默认展开的层级 */
export const DEFAULT_EXPANDED_VALUE = 4;

/** sessionStorage存储所需key */
export const HAS_SELECT_LEVEL_KEY = 'hasSelectLevelKey';

const billTypes = [
  '采购入库单',
  '采购退货单',
  '销售出库单',
  '销售退货单',
  '费用单',
  '其他收入单',
  '报损单',
  '报溢单',
  '调拨出库单',
  '调拨入库单',
  '其他出库单',
  '其他入库单',
  '库存调价单',
  '调账单',
];

export const billTypeOptions = getBillTypeOptions(billTypes);
export const billTypeList = billTypeOptions.map((item) => item.value);

const hideBusinessTypes = [
  BillBusinessType['销售出库单供销'],
  BillBusinessType['销售退货单供销退货'],
  BillBusinessType['销售出库单代销'],
  BillBusinessType['销售退货单代销退货'],
];

export const businessTypeList = getBusinessDataByBillData(
  billTypeList,
  billTypeOptions,
  'businessTypes',
)
  .filter((r) => !hideBusinessTypes.includes(r.value))
  .map((r) => r.value);
