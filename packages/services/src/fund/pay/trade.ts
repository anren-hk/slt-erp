import type { YTRequest } from '@slt/net';
import type {
  PayTradeOrderListPageDTO,
  PayTradeOrderListPageParams,
} from './trade.type';

/** 金融-账户中心-交易管理 */
export const fundPayTradeOrderListPage = (
  data?: PayTradeOrderListPageParams,
): YTRequest<PayTradeOrderListPageDTO> => {
  return {
    url: '/fund/pay/trade/order/list/page',
    data,
  };
};
