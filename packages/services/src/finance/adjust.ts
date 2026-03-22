import type { YTRequest } from '@slt/net';
import type {
  FinanceAdjustOrderCreateOrUpdateParams,
  FinanceAdjustAccountQueryOrderListDTO,
  FinanceAdjustAccountQueryOrderListParams,
} from './adjust.interface';
import type { CheckResultParams } from '../bill/purchase.interface';
import type { ReceiptCheckType } from '@slt/utils';

/** 调账单单据列表 */
export const financeAdjustAccountQueryOrderList = (
  data?: FinanceAdjustAccountQueryOrderListParams,
): YTRequest<FinanceAdjustAccountQueryOrderListDTO> => {
  return {
    url: `/stock/adjust/account/query/order/list`,
    data,
  };
};

/** 根据id查询单据 */
export const financeAdjustAccountQueryOrder = (data: {
  id: string;
}): YTRequest<FinanceAdjustAccountQueryOrderListDTO> => {
  return {
    url: `/stock/adjust/account/query/order`,
    data,
  };
};

/** 删除单据 */
export const financeAdjustAccountDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: `/stock/adjust/account/delete`,
    data,
  };
};

/** 批量删除单据 */
export const financeAdjustAccountBatchDelete = (data: {
  idList: string[];
}): YTRequest<boolean> => {
  return {
    url: `/stock/adjust/account/batch/delete`,
    data,
  };
};

/** 修改调账单 */
export const financeAdjustAccountUpdateOrder = (
  data: FinanceAdjustOrderCreateOrUpdateParams,
): YTRequest<string> => {
  return {
    url: `/stock/adjust/account/update/order`,
    data,
  };
};

/** 更新、删除校验 */
export const financeAdjustAccountCheckUpdateOrDelete = (data: {
  id: string;
  checkType: ReceiptCheckType;
}): YTRequest<CheckResultParams> => {
  return {
    url: `/stock/adjust/account/check/update/or/delete`,
    data,
  };
};

/** 创建调账单 */
export const financeAdjustAccountCreateOrder = (
  data: FinanceAdjustOrderCreateOrUpdateParams,
): YTRequest<string> => {
  return {
    url: `/stock/adjust/account/create/order`,
    data,
  };
};

/** 保存、更新校验 */
export const financeAdjustAccountCheckCreateOrUpdateOrder = (
  data: FinanceAdjustOrderCreateOrUpdateParams,
): YTRequest<CheckResultParams> => {
  return {
    url: `/stock/adjust/account/check/create/or/update/order`,
    data,
  };
};
