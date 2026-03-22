import type { YTRequest } from '@slt/net';
import type { BillTypeDataValue } from '@slt/utils';
import type { CommonTableResultVO } from '../common.types';
import type {
  RequestSaleReportDetailHeaderData,
  RequestSaleReportDetailListData,
  RequestSaleReportNetProfitAmountHeaderData,
  RequestSaleReportNetProfitAmountListData,
  ResponseSaleReportDetailHeaderData,
  ResponseSaleReportDetailListData,
  ResponseSaleReportNetProfitAmountHeaderData,
  ResponseSaleReportNetProfitAmountListData,
} from './saleStatistics.type';

/** --------------------------------销售毛利统计---------------------------------- */
/** 销售毛利统计头部数据 */
export const billSaleReportNetProfitAmountHeader = (
  data?: RequestSaleReportNetProfitAmountHeaderData,
): YTRequest<ResponseSaleReportNetProfitAmountHeaderData> => {
  return {
    url: '/stock/sale/report/net/profit/amount/header',
    data,
  };
};

/** 销售毛利统计 */
export const billSaleReportNetProfitAmountList = (
  data?: RequestSaleReportNetProfitAmountListData,
): YTRequest<
  CommonTableResultVO<ResponseSaleReportNetProfitAmountListData>
> => {
  return {
    url: '/stock/sale/report/net/profit/amount/list',
    data,
  };
};

/** --------------------------------销售明细统计---------------------------------- */
/** 销售明细统计头部数据 */
export const billSaleReportDetailHeader = (
  data?: RequestSaleReportDetailHeaderData,
): YTRequest<ResponseSaleReportDetailHeaderData> => {
  return {
    url: '/stock/sale/report/detail/header',
    data,
  };
};
/** 销售明细统计 */
export const billSaleReportDetailList = (
  data?: RequestSaleReportDetailListData,
): YTRequest<ResponseSaleReportDetailListData> => {
  return {
    url: '/stock/sale/report/detail/list',
    data,
  };
};

/** 销售单据及其业务类型枚举获取 */
export const billSaleReportSaleEnum = (): YTRequest<BillTypeDataValue[]> => {
  return {
    url: '/stock/sale/report/sale/enum',
  };
};
