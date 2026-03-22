import type { YTRequest } from '@slt/net';
import type {
  StockInventoryDetailPageQueryDTO,
  StockInventoryDetailPageQueryParams,
  StockInventoryReportPageQueryDTO,
  StockInventoryReportPageQueryParams,
} from './report.type';

/** 进销存报表列表 */
export const stockInventoryReportPageQuery = (
  data?: StockInventoryReportPageQueryParams,
): YTRequest<StockInventoryReportPageQueryDTO> => {
  return {
    url: '/stock/purchase/sale/report/page/data',
    data,
  };
};

/** 出入库明细列表 */
export const stockInventoryDetailPageQuery = (
  data?: StockInventoryDetailPageQueryParams,
): YTRequest<StockInventoryDetailPageQueryDTO> => {
  return {
    url: '/stock/purchase/sale/report/detail/page/data',
    data,
  };
};
