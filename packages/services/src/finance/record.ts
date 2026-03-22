import type { YTRequest } from '@slt/net';
import type {
  FinanceRecordCategoryTreeParams,
  FinanceRecordCategoryTreeResponse,
  FinanceRecordDetailParams,
  FinanceRecordDetailResponse,
  FinanceRecordReportDimensionParams,
  DimensionReportVO,
  FinanceRecordReportParams,
  FinanceRecordReportResponse,
} from './record.type';

/** 获取利润表统计数据 */
export const financeRecordReportService = (
  data?: FinanceRecordReportParams,
): YTRequest<FinanceRecordReportResponse> => {
  return {
    url: '/stock/record/report',
    data,
  };
};

/** 按维度统计利润表 */
export const financeRecordReportDimensionService = (
  data?: FinanceRecordReportDimensionParams,
): YTRequest<DimensionReportVO> => {
  return {
    url: '/stock/record/report/dimension',
    data,
  };
};

/** 明细账本列表 */
export const financeRecordDetailService = (
  data?: FinanceRecordDetailParams,
): YTRequest<FinanceRecordDetailResponse> => {
  return {
    url: '/stock/record/details',
    data,
  };
};

/** 获取项目选项 */

export const financeRecordCategoryTreeService = (
  data?: FinanceRecordCategoryTreeParams,
): YTRequest<FinanceRecordCategoryTreeResponse[]> => {
  return {
    url: '/stock/record/category/tree',
    data,
  };
};
