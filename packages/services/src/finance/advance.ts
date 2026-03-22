import type { YTRequest } from '@slt/net';
import type {
  FinanceAdvanceBillSaveCheckDTO,
  FinanceAdvanceFinanceBillGetDTO,
  FinanceAdvanceFinanceBillSaveParams,
  FinanceBillQueryOrderDTO,
  FinanceBillReviewParams,
  FinanceExpenseAndOtherIncomeBillSaveDTO,
  FinanceExpenseFinishCheckVO,
} from './advance.interface';
import type { CommonRecord } from '@slt/base-utils';
import type { CheckResultParams } from '../bill/purchase.interface';
import type {
  BillBusinessType,
  ReceiveAndPaymentBillCheckType,
} from '@slt/utils';
import type { BatchOperationResultVO } from '../common.types';

/** 新增预付款单、预收款单  */
export const financeAdvanceFinanceBillSave = (
  data: FinanceAdvanceFinanceBillSaveParams,
): YTRequest<string> => {
  return {
    url: '/stock/advance/finance/bill/save',
    data,
  };
};

/** 预付款单、预收款单回显数据 */
export const financeAdvanceFinanceBillGet = (data?: {
  id: string;
}): YTRequest<FinanceAdvanceFinanceBillGetDTO> => {
  return {
    url: '/stock/advance/finance/bill/get',
    data,
  };
};

/** 编辑预付款单、预收款单 */
export const financeAdvanceFinanceBillUpdate = (
  data?: FinanceAdvanceFinanceBillSaveParams & {
    id: string;
  },
): YTRequest<string> => {
  return {
    url: '/stock/advance/finance/bill/update',
    data,
  };
};

/** 删除预付款单、预收款单  */
export const financeAdvanceFinanceBillDel = (data?: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/advance/finance/bill/del',
    data,
  };
};

/** 批量删除预付款单、预收款单草稿  */
export const financeAdvanceFinanceBillBatchDelDraft = (data?: {
  idList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/stock/advance/finance/bill/batch/del/draft',
    data,
  };
};

/** 新增编辑预付款单、预收款单-保存校验 */
export const financeAdvanceFinanceBillSaveAdvanceCheck = (
  data: FinanceAdvanceFinanceBillSaveParams,
): YTRequest<FinanceAdvanceBillSaveCheckDTO> => {
  return {
    url: '/stock/advance/finance/bill/save/advance/check',
    data,
  };
};

/** 计算单据总金额 */
export const financeAdvanceFinanceBillCalculateTotalAmount = (
  data?: CommonRecord,
): YTRequest<string> => {
  return {
    url: '/stock/advance/finance/bill/calculate/total/amount',
    data,
  };
};

/** 收款单、付款单保存 */
export const financeReceiveAndPaymentBillCreateOrder = (
  data: CommonRecord,
): YTRequest<boolean> => {
  return {
    url: '/stock/receive/and/payment/bill/create/order',
    data,
  };
};

export const financeReceiveAndPaymentBillCreateOrderV2 = (
  data: CommonRecord,
): YTRequest<{
  billId?: string;
  billNo?: string;
}> => {
  return {
    url: '/stock/receive/and/payment/bill/create/order/v2',
    data,
  };
};

/** 收款单、付款单编辑 */
export const financeReceiveAndPaymentBillUpdateOrder = (
  data: CommonRecord,
): YTRequest<boolean> => {
  return {
    url: '/stock/receive/and/payment/bill/update/order',
    data,
  };
};

/** 收款单、付款单编辑 */
export const financeReceiveAndPaymentBillUpdateOrderV2 = (
  data: CommonRecord,
): YTRequest<boolean> => {
  return {
    url: '/stock/receive/and/payment/bill/update/order/v2',
    data,
  };
};

/** 收款单、付款单回显 */
export const financeReceiveAndPaymentBillQueryOrder = (data?: {
  id: string;
}): YTRequest<FinanceBillQueryOrderDTO> => {
  return {
    url: '/stock/receive/and/payment/bill/query/order',
    data,
  };
};

/** 收款单校验 */
export const financeReceiveAndPaymentBillCheckCreateOrUpdateOrder = (
  data: CommonRecord,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/receive/and/payment/bill/check/create/or/update/order',
    data,
  };
};

/** 收款单、付款单单据编号重复校验 */
export const financeReceiveAndPaymentBillBillNoRepeated = (data: {
  billNo?: string;
  id?: string;
  businessType?: BillBusinessType;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/receive/and/payment/bill/bill/no/repeated',
    data,
  };
};

/** 编辑及单个删除收款单、付款单校验 */
export const financeReceiveAndPaymentBillCheckUpdateOrDelete = (data: {
  id: string;
  checkType: ReceiveAndPaymentBillCheckType;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/receive/and/payment/bill/check/update/or/delete',
    data,
  };
};

/** 单个删除收款单、付款单 */
export const financeReceiveAndPaymentBillDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/receive/and/payment/bill/delete',
    data,
  };
};

/**单个删除收付款-同步异步执行接口 */
export const financeReceiveAndPaymentBillDeleteV2 = (data: {
  id: string;
}): YTRequest<boolean | { taskId?: string }> => {
  return {
    url: '/stock/receive/and/payment/bill/delete/v2',
    data,
  };
};

/** 批量删除收、付款单 */
export const financeReceiveAndPaymentBillBatchDelete = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/receive/and/payment/bill/batch/delete',
    data,
  };
};

/** 单条删除已确认的预收款、预付款单据 */
export const financeAdvanceFinanceBillDelCheck = (data: {
  id: string;
}): YTRequest<FinanceAdvanceBillSaveCheckDTO> => {
  return {
    url: '/stock/advance/finance/bill/del/check',
    data,
  };
};

/** 协同单据审核通过、拒绝 */
export const financeAdvanceFinanceBillDelReview = (
  data: FinanceBillReviewParams,
): YTRequest<boolean> => {
  return {
    url: '/stock/advance/finance/bill/review',
    data,
  };
};

/** 新建费用、其他收入单 */
export const financeExpenseAndOtherIncomeBillSave = (
  data: FinanceExpenseAndOtherIncomeBillSaveDTO,
): YTRequest<{
  /**
   * 异步处理key
   */
  taskId?: string;
  /**
   * 单据id
   */
  billId?: string;
}> => {
  return {
    url: '/stock/expense/and/other/income/bill/save',
    data,
  };
};

/** 检查对账单是否创建完成Url */
export const expenseAndOtherIncomeBillCheckFinishUrl =
  '/stock/expense/and/other/income/bill/check/finish';

/** 异步创建费用单结果查询 */
export const expenseAndOtherIncomeBillCheckFinishByKey = (
  key: string,
): YTRequest<FinanceExpenseFinishCheckVO> => {
  return {
    url: `/stock/expense/and/other/income/bill/check/finish/${key}`,
    method: 'get',
  };
};

/** 更新费用、其他收入单 */
export const financeExpenseAndOtherIncomeBillUpdate = (
  data: CommonRecord,
): YTRequest<{
  /**
   * 异步处理key
   */
  taskId?: string;
  /**
   * 单据id
   */
  billId?: string;
}> => {
  return {
    url: '/stock/expense/and/other/income/bill/update',
    data,
  };
};

/** 新建编辑费用、其他收入单-保存校验 */
export const financeExpenseAndOtherIncomeBillSaveOrUpdateCheck = (
  data: CommonRecord,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/expense/and/other/income/bill/save/or/update/check',
    data,
  };
};

/** 费用单和其他收入单查询 */
export const financeExpenseAndOtherIncomeBillList = (data?: {
  billType: string;
}): YTRequest<any> => {
  return {
    url: '/stock/expense/and/other/income/bill/list',
  };
};

/** 删除、更新:费用、其他收入单前置校验 */
export const financeExpenseAndOtherIncomeBillDeleteOrUpdateCheck = (data: {
  id: string;
  checkType: ReceiveAndPaymentBillCheckType;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/expense/and/other/income/bill/delete/or/update/check',
    data,
  };
};

/** 删除费用、其他收入单 */
export const financeExpenseAndOtherIncomeBillDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/expense/and/other/income/bill/delete',
    data,
  };
};

/** 删除费用(可能走任务中心) */
export const financeExpenseAndOtherIncomeBillDeleteTask = (data: {
  id: string;
}): YTRequest<boolean | { taskId?: string }> => {
  return {
    url: '/stock/expense/and/other/income/bill/delete/task',
    data,
  };
};

/** 批量删除费用、其他收入单 */
export const financeExpenseAndOtherIncomeBillBatchDel = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/expense/and/other/income/bill/batch/delete',
    data,
  };
};

/** 费用单、其他收入单详情 */
export const financeExpenseAndOtherIncomeBillGet = (data: {
  id: string;
}): YTRequest<FinanceBillQueryOrderDTO> => {
  return {
    url: '/stock/expense/and/other/income/bill/get',
    data,
  };
};

// /api/finance/expense/and/other/income/bill/statistics/amount
/** 费用单和其他收入单合计 */
export const financeExpenseAndOtherIncomeBillStatisticsAmount = (
  data: CommonRecord,
): YTRequest<{
  // 总金额
  totalAmount?: number;
  // 已分配金额
  allocatedAmount?: number;
  // 待分配金额
  waitAllocatedAmount?: number;
}> => {
  return {
    url: '/stock/expense/and/other/income/bill/statistics/amount',
    data,
  };
};
