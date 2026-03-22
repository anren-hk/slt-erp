import type { YTRequest } from '@slt/net';
import type { CommonTableResultVO } from '../common.types';
import type {
  FinanceOpeningPayReceivImportParams,
  FinanceOpeningPayReceivQueryPageParams,
  FinanceOpeningPayReceivTotalDataVO,
  FinanceOpeningPayReceivUpdateParams,
  OpeningPayReceiveCharacterType,
  OpeningPayReceiveVO,
} from './opening.types';

/** 期初应收应付列表 */
export const financeOpeningPayReceivQueryPageUrl =
  '/stock/opening/pay/receiv/query/page';

/** 期初应收应付列表 */
export const financeOpeningPayReceivQueryPage = (
  data: FinanceOpeningPayReceivQueryPageParams,
): YTRequest<CommonTableResultVO<OpeningPayReceiveVO>> => {
  return {
    url: financeOpeningPayReceivQueryPageUrl,
    data,
  };
};

/** 下载模版 */
export const financeOpeningPayReceivDownloadTemplate = (data: {
  id: OpeningPayReceiveCharacterType;
}): YTRequest<string> => {
  return {
    url: '/stock/opening/pay/receiv/download/template',
    data,
  };
};

/** 更新应收应付 */
export const financeOpeningPayReceivUpdate = (
  data: FinanceOpeningPayReceivUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/stock/opening/pay/receiv/update',
    data,
  };
};

/** 校验是否可以更新应收应付 */
export const financeOpeningPayReceivCheckUpdate = (data: {
  id: string;
  charactarType: OpeningPayReceiveCharacterType;
}): YTRequest<string> => {
  return {
    url: '/stock/opening/pay/receiv/check/update',
    data,
  };
};

/** 应收应付合计数据 */
export const financeOpeningPayReceivTotalData = (
  data: FinanceOpeningPayReceivQueryPageParams,
): YTRequest<FinanceOpeningPayReceivTotalDataVO> => {
  return {
    url: '/stock/opening/pay/receiv/total/data',
    data,
  };
};

/** 应收应付导入 */
export const financeOpeningPayReceivImport = (
  data: FinanceOpeningPayReceivImportParams,
): YTRequest<string> => {
  return {
    url: '/stock/opening/pay/receiv/import',
    data,
  };
};
