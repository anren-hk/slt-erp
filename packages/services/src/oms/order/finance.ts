import type { YTRequest } from '@slt/net';
import type {
  OrderFinanceStatisticsPageParams,
  OrderFinanceStatisticsPageDTO,
  OrderFinanceStatisticsTotalDTO,
  OrderFinanceStatisticsHeadTotalDTO,
} from './finance.interface';

/** 订单销售统计列表 */
export const omsOrderFinanceStatisticsPage = (
  data?: OrderFinanceStatisticsPageParams,
): YTRequest<OrderFinanceStatisticsPageDTO> => {
  return {
    url: '/oms/order/finance/statistics/page',
    data,
  };
};

/** 订单销售统计合计 */
export const omsOrderFinanceStatisticsTotal = (
  data: OrderFinanceStatisticsPageParams,
): YTRequest<OrderFinanceStatisticsTotalDTO> => {
  return {
    url: '/oms/order/finance/statistics/total',
    data,
  };
};

/** 订单销售统计头部合计 */
export const omsOrderFinanceStatisticsHeadTotal = (
  data: OrderFinanceStatisticsPageParams,
): YTRequest<OrderFinanceStatisticsHeadTotalDTO> => {
  return {
    url: '/oms/order/finance/statistics/head/total',
    data,
  };
};
