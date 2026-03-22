import type { YTRequest } from '@slt/net';
import type {
  AccountBalanceDTO,
  FinanceAccountChangeReportCommonParams,
  FinanceAccountChangeReportDTO,
  FinanceAccountChangeReportDetailDTO,
  FinanceAccountChangeReportSupplierChangesDTO,
  FinanceAdvanceFinanceBillListParams,
  FinanceBillDTO,
  TenantSynergyConf,
} from './account.interface';

/**客户金额查询 */
export const financeQueryAccountBalance = (
  merchantBaseInfoId: string,
): YTRequest<AccountBalanceDTO> => {
  return {
    url: `/stock/account/find`,
    data: {
      merchantBaseInfoId,
    },
  };
};

/** 预收、付款单列表查询接口  */
export const financeAdvanceFinanceBillList = (
  data?: FinanceAdvanceFinanceBillListParams,
): YTRequest<FinanceBillDTO> => {
  return {
    url: '/stock/advance/finance/bill/list',
    data,
  };
};

/** 收、付款单列表查询接口  */
export const financeReceiveAndPaymentBillQueryOrderList = (
  data?: FinanceAdvanceFinanceBillListParams,
): YTRequest<FinanceBillDTO> => {
  return {
    url: '/stock/receive/and/payment/bill/query/order/list',
    data,
  };
};

/** 判断选择客户/供应商是否开启协同  */
export const financeAccountQuerySynergyConf = (data: {
  billType: string;
  customerId: string | number;
}): YTRequest<Omit<TenantSynergyConf, 'merchantId'>> => {
  return {
    url: '/stock/account/query/synergy/conf',
    data,
  };
};

/** 分销商查看供应商表头信息  */
export const financeAccountChangeReportSupplier = (
  data: FinanceAccountChangeReportCommonParams,
): YTRequest<FinanceAccountChangeReportDTO> => {
  return {
    url: '/stock/account/change/report/supplier',
    data,
  };
};

/** 供应商分查看销商表头信息  */
export const financeAccountChangeReportDistribution = (
  data: FinanceAccountChangeReportCommonParams,
): YTRequest<FinanceAccountChangeReportDTO> => {
  return {
    url: '/stock/account/change/report/distribution',
    data,
  };
};

/** 分销商查看供应商可用总览 */
export const financeAccountChangeReportSupplierDetail = (
  data?: FinanceAccountChangeReportCommonParams,
): YTRequest<FinanceAccountChangeReportDetailDTO[]> => {
  return {
    url: '/stock/account/change/report/supplier/detail',
    data,
  };
};

/** 供应商查看分销商可用总览 */
export const financeAccountChangeReportDistributionDetail = (
  data?: FinanceAccountChangeReportCommonParams,
): YTRequest<FinanceAccountChangeReportDetailDTO[]> => {
  return {
    url: '/stock/account/change/report/distribution/detail',
    data,
  };
};

/** 分销商查看供应商额度变动明细 */
export const financeAccountChangeReportSupplierChanges = (
  data?: FinanceAccountChangeReportCommonParams,
): YTRequest<FinanceAccountChangeReportSupplierChangesDTO> => {
  return {
    url: '/stock/account/change/report/supplier/changes',
    data,
  };
};

/** 供应商查看分销商额度变动明细 */
export const financeAccountChangeReportDistributionChanges = (
  data?: FinanceAccountChangeReportCommonParams,
): YTRequest<FinanceAccountChangeReportSupplierChangesDTO> => {
  return {
    url: '/stock/account/change/report/distribution/changes',
    data,
  };
};
