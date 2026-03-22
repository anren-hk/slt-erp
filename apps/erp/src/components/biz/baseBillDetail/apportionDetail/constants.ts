import { getBillTypeOptions } from '@/utils/bill';

/** 手工分摊最大单据选择数据 */
export const MAX_BILL_SELECT = 2000;

export const billTypeOptions = getBillTypeOptions(['销售出库单', '销售退货单']);
