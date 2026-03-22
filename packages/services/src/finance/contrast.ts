import type { YTRequest } from '@slt/net';
import type {
  FailGenBillVO,
  FinanceContrastTenantReceiptCountDTO,
} from './contrast.interface';
import type { BooleanNumber } from '@slt/utils';
import type { ContrastQueryReceivableInfoParams } from './credit.interface';
import type { StatementTransactionBillCreateVo } from '../stock/statement.type';

/** 客户对账-查询客户未对账完成的期初单 */
export const financeContrastCustomerOpeningCount = (data: {
  customerIds: string[];
}): YTRequest<BooleanNumber> => {
  return {
    url: '/stock/contrast/customer/opening/count',
    data,
  };
};

/** 供应商对账-查询供应商未对账完成的期初单 */
export const financeContrastSupplierOpeningCount = (data: {
  customerIds: string[];
}): YTRequest<BooleanNumber> => {
  return {
    url: '/stock/contrast/supplier/opening/count',
    data,
  };
};

/** 客户对账-客户对账统计待结算的收款单 */
export const financeContrastCustomerReceiptCount =
  (): YTRequest<FinanceContrastTenantReceiptCountDTO> => {
    return {
      url: '/stock/contrast/customer/receipt/count',
      data: {},
    };
  };

/** 供应商对账-查询待结算付款单 */
export const financeContrastSupplierReceiptCount =
  (): YTRequest<FinanceContrastTenantReceiptCountDTO> => {
    return {
      url: '/stock/contrast/supplier/receipt/count',
      data: {},
    };
  };

/** 去收款信息获取 */
export const contrastQueryReceivableInfo = (data: {
  contrastIdList: string[];
}): YTRequest<ContrastQueryReceivableInfoParams> => {
  return {
    url: '/stock/contrast/query/receivable/info',
    data,
  };
};

/** 去收款确认 */
export const transactionBillCreateOrderByContrast = (data: {
  /** 业务类型 */
  businessType: string;
  /** 对账id */
  contrastIdList: string[];
  /** 客户id */
  customerId: string;
  /** 收款账户 */
  accountId: string;
}): YTRequest<StatementTransactionBillCreateVo> => {
  return {
    url: '/stock/receive/and/payment/bill/create/order/by/contrast',
    data,
  };
};
/** 查询生成失败的销售出库单和销售退货单 */
export const contrastFailGenBillQuery = (): YTRequest<FailGenBillVO> => {
  return {
    url: '/stock/contrast/fail/gen/bill/query',
  };
};
