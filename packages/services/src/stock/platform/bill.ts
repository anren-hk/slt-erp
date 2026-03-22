import type { YTRequest } from '@slt/net';
import type {
  StockPlatformBillDyBillSearchDTO,
  StockPlatformBillDyBillSearchParams,
  StockPlatformBillHandleDownloadParams,
  StockPlatformBillHandleDownloadDTO,
  StockPlatformBillImportParams,
  StockPlatformBillJdDailySearchDTO,
  StockPlatformBillJdDailySearchParams,
  StockPlatformBillJdWalletSearchDTO,
  StockPlatformBillJdWalletSearchParams,
  StockPlatformBillKsGoodsPaymentSearchDTO,
  StockPlatformBillKsGoodsPaymentSearchParams,
  StockPlatformBillKsRefundSearchDTO,
  StockPlatformBillKsRefundSearchParams,
  StockPlatformBillKsWalletSearchDTO,
  StockPlatformBillKsWalletSearchParams,
  StockPlatformBillOtherSearchDTO,
  StockPlatformBillOtherSearchParams,
  StockPlatformBillPddBillSearchDTO,
  StockPlatformBillPddBillSearchParams,
  StockPlatformBillStatisticsAmountDTO,
  StockPlatformBillStatisticsAmountParams,
  StockPlatformBillTxAlipaySearchDTO,
  StockPlatformBillTxAlipaySearchParams,
  StockPlatformBillTxWechatSearchDTO,
  StockPlatformBillTxWechatSearchParams,
  StockPlatformBillWriteCustomRemarkDTO,
  StockPlatformBillWriteCustomRemarkParams,
  StockPlatformBillWxFlowsSearchDTO,
  StockPlatformBillWxFlowsSearchParams,
  StockPlatformBillTaskProgressDTO,
  StockPlatformBillDelParams,
  StockPlatformBillCategoryCollectParams,
  StockPlatformBillCategoryConditionDTO,
  StockPlatformBillCategoryConditionSaveParams,
  StockPlatformBillCategoryDTO,
  StockPlatformBillCategoryQueryParams,
  StockPlatformBillCategorySaveParams,
  StockPlatformBillDeletesFailDTO,
} from './bill.type';
import type { CommonTableResultVO } from '../../common.types';
import type { CommonRecord } from 'packages/base-utils/src';

/** 淘系账单支付宝账单查询 */
export const stockPlatformBillTxAlipaySearch = (
  params?: StockPlatformBillTxAlipaySearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillTxAlipaySearchDTO>> => {
  return {
    url: '/stock/platform/bill/tx/alipay/search',
    data: params,
  };
};

/** 淘系账单微信账单查询 */
export const stockPlatformBillTxWechatSearch = (
  params?: StockPlatformBillTxWechatSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillTxWechatSearchDTO>> => {
  return {
    url: '/stock/platform/bill/tx/wechat/search',
    data: params,
  };
};

/** 京东日账单查询 */
export const stockPlatformBillJdDailySearch = (
  params?: StockPlatformBillJdDailySearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillJdDailySearchDTO>> => {
  return {
    url: '/stock/platform/bill/jd/daily/search',
    data: params,
  };
};

/** 京东钱包账单查询 */
export const stockPlatformBillJdWalletSearch = (
  params?: StockPlatformBillJdWalletSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillJdWalletSearchDTO>> => {
  return {
    url: '/stock/platform/bill/jd/wallet/search',
    data: params,
  };
};

/** 拼多多货款账单查询 */
export const stockPlatformBillPddBillSearch = (
  params?: StockPlatformBillPddBillSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillPddBillSearchDTO>> => {
  return {
    url: '/stock/platform/bill/pdd/bill/search',
    data: params,
  };
};

/** 抖音账单 查询 */
export const stockPlatformBillDyBillSearch = (
  params?: StockPlatformBillDyBillSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillDyBillSearchDTO>> => {
  return {
    url: '/stock/platform/bill/dy/bill/search',
    data: params,
  };
};

/** 快手货款 查询 */
export const stockPlatformBillKsGoodsPaymentSearch = (
  params?: StockPlatformBillKsGoodsPaymentSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillKsGoodsPaymentSearchDTO>> => {
  return {
    url: '/stock/platform/bill/ks/goods/payment/search',
    data: params,
  };
};

/** 快手结算后退款 查询 */
export const stockPlatformBillKsRefundSearch = (
  params?: StockPlatformBillKsRefundSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillKsRefundSearchDTO>> => {
  return {
    url: '/stock/platform/bill/ks/refund/search',
    data: params,
  };
};

/** 快手安心钱包 查询 */
export const stockPlatformBillKsWalletSearch = (
  params?: StockPlatformBillKsWalletSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillKsWalletSearchDTO>> => {
  return {
    url: '/stock/platform/bill/ks/wallet/search',
    data: params,
  };
};

/** 微信账单-资金流水 查询 */
export const stockPlatformBillWxFlowsSearch = (
  params?: StockPlatformBillWxFlowsSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillWxFlowsSearchDTO>> => {
  return {
    url: '/stock/platform/bill/wx/flows/search',
    data: params,
  };
};

/** 其他账单 查询 */
export const stockPlatformBillOtherSearch = (
  params?: StockPlatformBillOtherSearchParams,
): YTRequest<CommonTableResultVO<StockPlatformBillOtherSearchDTO>> => {
  return {
    url: '/stock/platform/bill/other/search',
    data: params,
  };
};

export const stockPlatformBillStatisticsAmount = (
  params?: StockPlatformBillStatisticsAmountParams,
): YTRequest<StockPlatformBillStatisticsAmountDTO> => {
  return {
    url: '/stock/platform/bill/statistics/amount',
    data: params,
  };
};

/** 手动下载账单 */
export const stockPlatformBillHandleDownload = (
  params?: StockPlatformBillHandleDownloadParams,
): YTRequest<StockPlatformBillHandleDownloadDTO> => {
  return {
    url: '/stock/platform/bill/handle/download',
    data: params,
  };
};

/** 添加自定义备注 */
export const stockPlatformBillWriteCustomRemark = (
  params?: StockPlatformBillWriteCustomRemarkParams,
): YTRequest<StockPlatformBillWriteCustomRemarkDTO> => {
  return {
    url: '/stock/platform/bill/write/custom/remark',
    data: params,
  };
};

/** 平台账单导入 - 公共接口 */
export const stockPlatformBillImport = (
  params?: StockPlatformBillImportParams,
): YTRequest<boolean> => {
  return {
    url: '/stock/platform/bill/import',
    data: params,
  };
};

/** 账单任务进度 */
export const stockPlatformBillTaskProgress = (data: {
  taskId: string;
}): YTRequest<StockPlatformBillTaskProgressDTO> => ({
  url: `/stock/platform/bill/task/progress/${data.taskId}`,
  method: 'GET',
});

/** 平台账单删除 */
export const stockPlatformBillDeletes = (
  data: StockPlatformBillDelParams,
): YTRequest<{
  taskId?: string;
  result: StockPlatformBillDeletesFailDTO;
}> => ({
  url: `/stock/platform/bill/deletes`,
  data,
});

/** 平台账单删除任务进度 */
export const stockPlatformBillTaskDelProgress = (
  taskId: string,
): YTRequest<StockPlatformBillTaskProgressDTO> => ({
  url: `/stock/platform/bill/task/progress/${taskId}`,
  method: 'GET',
});

/** 查询各平台账单类型可选择的字段 */
export const stockPlatformBillCategoryFieldQuery = (data: {
  platformBillType?: number;
  platformBillSubType?: number;
}): YTRequest<{ code: string; field: string }[]> => ({
  url: '/stock/platform/bill/category/field/query',
  data,
});

/** 保存账单项目 */
export const stockPlatformBillCategorySave = (
  data: StockPlatformBillCategorySaveParams,
): YTRequest<string> => ({
  url: '/stock/platform/bill/category/save',
  data,
});

/** 删除账单项目 */
export const stockPlatformBillCategoryDelete = (data: {
  id: string;
}): YTRequest<boolean> => ({
  url: '/stock/platform/bill/category/delete',
  data,
});

/** 查询账单项目 */
export const stockPlatformBillCategoryQuery = (
  data: StockPlatformBillCategoryQueryParams,
): YTRequest<StockPlatformBillCategoryDTO[]> => ({
  url: '/stock/platform/bill/category/query',
  data,
});

/** 查询账单项目规则 */
export const stockPlatformBillCategoryConditionQuery = (data: {
  categoryId: string;
}): YTRequest<StockPlatformBillCategoryConditionDTO[]> => ({
  url: '/stock/platform/bill/category/condition/query',
  data,
});

/** 保存账单项目规则 */
export const stockPlatformBillCategoryConditionSave = (
  data: StockPlatformBillCategoryConditionSaveParams,
): YTRequest<boolean> => ({
  url: '/stock/platform/bill/category/condition/save',
  data,
});

/** 重新整理账单 */
export const stockPlatformBillCategoryCollect = (
  data: StockPlatformBillCategoryCollectParams,
): YTRequest<{
  taskId: string;
}> => ({
  url: '/stock/platform/bill/category/collect',
  data,
});

/** 查询整理账单进度 */
export const stockPlatformBillCategoryCollectTask = (
  taskId: string,
): YTRequest<{ complete: boolean }> => ({
  url: `/stock/platform/bill/category/collect/task/${taskId}`,
  data: {},
  method: 'GET',
});
