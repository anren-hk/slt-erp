import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type { BillTypeDataValue } from '@slt/utils';
import type {
  ContrastQuery,
  ContrastRecordRespVO,
  RequestBasicReconciliationQueryData,
  RequestBasicShareBillQueryData,
  RequestBasicSummaryQueryData,
  RequestCollectionDetailQueryData,
  RequestUpdateHasReconciliationData,
  ResponsePrepaidDetailData,
  ResponseReceivableDetailData,
  ResponseReconciliationData,
  ResponseReconciliationTotalData,
  ResponseShareBillData,
  ResponseSummaryData,
  ResponseSummaryTotalData,
} from './account.type';
import type { ResponseStatisticsTable } from '../distributor/merchant.interface';
import type { CommonTableResultVO } from '../../common.types';

/** 应收账款汇总页面表格数据获取 */
export const basicReceivableSummaryQuery = (
  data?: RequestBasicSummaryQueryData,
): YTRequest<ResponseStatisticsTable<ResponseSummaryData>> => {
  return {
    url: '/stock/account/receivable/page',
    data,
  };
};

/** 应付账款汇总页面表格数据获取 */
export const financeAccountPayableSummaryQuery = (
  data?: RequestBasicSummaryQueryData,
): YTRequest<ResponseStatisticsTable<ResponseSummaryData>> => {
  return {
    url: '/stock/account/payable/page',
    data,
  };
};
/** 应收/付账款汇总，表尾合计 */
export const financeAccountPayableTotalDataService = (
  data?: RequestBasicSummaryQueryData & {
    /** 1、应收；2、应付 */
    amountType: number;
  },
): YTRequest<ResponseSummaryTotalData> => {
  return {
    url: '/stock/account/payable/total/data',
    data,
  };
};

/** 应收明细页面表格数据获取 */
export const basicArrearsDetailQuery = (
  data?: RequestCollectionDetailQueryData,
): YTRequest<ResponseStatisticsTable<ResponseReceivableDetailData>> => {
  return {
    url: '/stock/contrast/detail/page',
    data,
  };
};

/** 应付明细页面表格数据获取 */
export const financeContrastSupplierDetailReconciliation = (
  data?: RequestBasicReconciliationQueryData,
): YTRequest<ResponseStatisticsTable<ResponseReceivableDetailData>> => {
  return {
    url: '/stock/contrast/supplier/detail/reconciliation',
    data,
  };
};

/** 预收明细页面表格数据获取 */
export const basicAdvanceDetailQuery = (
  data?: RequestCollectionDetailQueryData,
): YTRequest<ResponseStatisticsTable<ResponseReceivableDetailData>> => {
  return {
    url: '/stock/contrast/advance/detail',
    data,
  };
};

/** 预付明细页面表格数据获取 */
export const financeContrastPayableDetailQuery = (
  data?: RequestCollectionDetailQueryData,
): YTRequest<ResponseStatisticsTable<ResponseReceivableDetailData>> => {
  return {
    url: '/stock/contrast/payable/detail',
    data,
  };
};

/** 客户对账页面表格数据获取 */
export const basicReconciliationQuery = (
  data?: RequestBasicReconciliationQueryData,
): YTRequest<
  ResponseReconciliationTotalData &
    CommonTableResultVO<ResponseReconciliationData>
> => {
  return {
    url: '/stock/contrast/page',
    data,
  };
};

/** 供应商对账页面表格数据获取 */
export const financeContrastSupplierReconciliationQuery = (
  data?: RequestBasicReconciliationQueryData,
): YTRequest<
  ResponseReconciliationTotalData &
    CommonTableResultVO<ResponseReconciliationData>
> => {
  return {
    url: '/stock/contrast/supplier/reconciliation',
    data,
  };
};

/** 获取分享账单链接 */
export const basicShareBillLinkGet = (
  data: RequestBasicShareBillQueryData,
): YTRequest<string> => {
  return {
    url: '/stock/contrast/create/share/path',
    data,
  };
};

/** 账单分享页面表格数据获取 */
export const basicShareBillQuery = (
  paramsStr: string,
): YTRequest<ResponseStatisticsTable<ResponseShareBillData>> => {
  return {
    url: `/stock/anon/account/bill?paramsStr=${paramsStr}`,
  };
};

/** 更新是否对账列 */
export const basicHasReconciliationUpdate = (
  data: RequestUpdateHasReconciliationData,
): YTRequest<string> => {
  return {
    url: '/stock/contrast/update/status',
    data,
  };
};

/** 获取单据类型（里面包含了业务类型） */
export const basicBillTypeQuery = (): YTRequest<{
  /** 对账/汇总取值字段 */
  billTypes: BillTypeDataValue[];
  /** 超期应收款取值字段 */
  expiredEnums: BillTypeDataValue[];
  /** 供应商对账取值字段 */
  supplierReconciliationEnums: BillTypeDataValue[];
}> => {
  return {
    url: '/stock/contrast/get/enums',
    method: 'GET',
  };
};

/** [应收明细、预收明细、应付明细、预付明细]获取单据类型（里面包含了业务类型） */
export const stockContrastGetDetailEnums = (): YTRequest<{
  /** 应收明细 取值字段 */
  billTypes: BillTypeDataValue[];
  /** 预付明细 取值字段 */
  advanceBillTypes: BillTypeDataValue[];
  /** 应付明细 取值字段 */
  supplierReconciliationEnums: BillTypeDataValue[];
  /** 预付明细 取值字段 */
  supplierAdvanceBillTypes: BillTypeDataValue[];
}> => {
  return {
    url: '/stock/contrast/get/detail/enums',
    method: 'GET',
  };
};

/** 获取需要结算的单据弹窗列表 */
export const basicFinanceContrastFindContrastRecord = (
  data?: ContrastQuery,
): YTRequest<ResponseStatisticsTable<ContrastRecordRespVO>> => {
  return {
    url: '/stock/contrast/find/contrast/record',
    data,
  };
};

/** 获取需要结算的单据弹窗列表v2 增加了批量查询失败弹窗数据接口 */
export const basicFinanceContrastFindContrastRecordV2 = (
  data?: ContrastQuery,
): YTRequest<ResponseStatisticsTable<ContrastRecordRespVO>> => {
  return {
    url: '/stock/contrast/find/contrast/record/v2',
    data,
  };
};

/***客户此前应收 */
export const basicFinanceContrastFindContrastReceivable = (
  data: CommonRecord,
): YTRequest<ResponseStatisticsTable<CommonRecord>> => {
  return {
    url: `/stock/receive/and/payment/bill/get/arrears/amount/${data?.consumerId}`,
    data,
    method: 'GET',
  };
};
