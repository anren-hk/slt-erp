import type { YTRequest } from '@slt/net';
import type {
  PlatformStatementBillDetailDTO,
  PlatformStatementErrorRangeConfigDTO,
  PlatformStatementPageDataDTO,
  PlatformStatementPageDataParams,
  PlatformStatementReceiveDetailDTO,
  PlatformStatementRuleListDTO,
  PlatformStatementRuleParams,
  PlatformStatementSumDTO,
  PlatformStatementWriteCustomRemarkParams,
} from './statement.type';
import type { BatchOperationResultVO } from '../../common.types';

/** 平台订单对账及核销查询分页接口 */
export const stockPlatformStatementPageData = (
  params?: PlatformStatementPageDataParams,
): YTRequest<PlatformStatementPageDataDTO> => {
  return {
    url: '/stock/platform/statement/page/data',
    data: params,
  };
};

/** 手工对账接口 */
export const stockPlatformStatementManualStatement = (params: {
  ids: string[];
}): YTRequest<boolean> => {
  return {
    url: '/stock/platform/statement/manual/statement',
    data: params,
  };
};

/** 获取误差范围设置 */
export const stockPlatformStatementErrorRangeConfig =
  (): YTRequest<PlatformStatementErrorRangeConfigDTO> => {
    return {
      url: '/stock/platform/statement/error/range/config',
      method: 'GET',
    };
  };

/** 更新误差范围设置 */
export const stockPlatformStatementErrorRangeConfigUpdate = (
  params: PlatformStatementErrorRangeConfigDTO,
): YTRequest<boolean> => {
  return {
    url: '/stock/platform/statement/error/range/config/update',
    data: params,
  };
};

/** 查询对账规则列表 */
export const stockPlatformStatementRuleList = (): YTRequest<
  PlatformStatementRuleListDTO[]
> => {
  return {
    url: '/stock/platform/statement/rule/list',
    method: 'GET',
  };
};

/** 设置对账规则 */
export const stockPlatformStatementRuleUpdate = (
  params: PlatformStatementRuleParams[],
): YTRequest<boolean> => {
  return {
    url: '/stock/platform/statement/rule/update',
    data: params,
  };
};

/** 手工核销 */
export const stockPlatformStatementManualWriteOff = (params: {
  ids: string[];
}): YTRequest<boolean> => {
  return {
    url: '/stock/platform/statement/manual/write/off',
    data: params,
  };
};

/** 平台订单对账及核销合计接口 */
export const stockPlatformStatementSum = (
  params: PlatformStatementPageDataParams,
): YTRequest<PlatformStatementSumDTO> => {
  return {
    url: '/stock/platform/statement/sum',
    data: params,
  };
};

/** 订单、售后应收详情 */
export const stockPlatformStatementReceiveDetail = (params?: {
  id: string;
  statementType: number;
}): YTRequest<PlatformStatementReceiveDetailDTO[]> => {
  return {
    url: '/stock/platform/statement/receive/detail',
    data: params,
    method: 'GET',
  };
};

/** 账单详情 */
export const stockPlatformStatementBillDetail = (params: {
  id: string;
  statementType: number;
}): YTRequest<PlatformStatementBillDetailDTO[]> => {
  return {
    url: '/stock/platform/statement/bill/detail',
    data: params,
    method: 'GET',
  };
};

/** 账单详情 */
export const stockPlatformStatementWriteCustomRemark = (
  params: PlatformStatementWriteCustomRemarkParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/platform/statement/write/custom/remark',
    data: params,
  };
};
