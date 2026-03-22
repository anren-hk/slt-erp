import type { YTRequest } from '@slt/net';
import type {
  OmsCommissionDrawDetailListPageDTO,
  OmsCommissionDrawDetailListPageParams,
  OmsCommissionDrawDetailSummaryDTO,
  OmsCommissionDrawListPageDTO,
  OmsCommissionDrawListPageParams,
  OmsCommissionDrawSummaryDTO,
} from './commission.interface';

/** 客户抽佣总览 */
export const omsCommissionDrawListPage = (
  data?: OmsCommissionDrawListPageParams,
): YTRequest<OmsCommissionDrawListPageDTO> => {
  return {
    url: '/oms/commission/draw/list/page',
    data,
  };
};

/** 客户抽佣总览合计 */
export const omsCommissionDrawSummary = (
  data?: OmsCommissionDrawListPageParams,
): YTRequest<OmsCommissionDrawSummaryDTO> => {
  return {
    url: '/oms/commission/draw/summary',
    data,
  };
};

/** 客户抽佣明细 */
export const omsCommissionDrawDetailListPage = (
  params?: OmsCommissionDrawDetailListPageParams,
): YTRequest<OmsCommissionDrawDetailListPageDTO> => {
  return {
    url: '/oms/commission/draw/detail/list/page',
    data: params,
  };
};

/** 客户抽佣明细合计 */
export const omsCommissionDrawDetailSummary = (
  data?: OmsCommissionDrawDetailListPageParams,
): YTRequest<OmsCommissionDrawDetailSummaryDTO> => {
  return {
    url: '/oms/commission/draw/detail/summary',
    data,
  };
};
