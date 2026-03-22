import type { YTRequest } from '@slt/net';
import type {
  FinanceCreditChangeBillCreateOrderParams,
  FinanceCreditChangeBillDTO,
} from './credit.interface';
import type { BillTypeEnum } from '@slt/utils';

/** 创建授信变更单 */
export const financeCreditChangeBillCreateOrder = (
  data?: FinanceCreditChangeBillCreateOrderParams,
): YTRequest<boolean> => {
  return {
    url: '/stock/credit/change/bill/create/order',
    data,
  };
};

/** 授信变更流水 */
export const financeCreditChangeBillListPage = (data?: {
  merchantNo?: string;
  merchantCustomName?: string;
  billType?: BillTypeEnum;
}): YTRequest<FinanceCreditChangeBillDTO[]> => {
  return {
    url: '/stock/credit/change/bill/list/page',
    data,
  };
};
