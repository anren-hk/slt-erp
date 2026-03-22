import type { YTRequest } from '@slt/net';
import type {
  PayCashierGetByCodeDTO,
  PayCashierGetByCodeParams,
  PayCashierPayParams,
} from './cashier.type';

/** 金融-账户中心-通过编码获取收银台信息 */
export const fundPayCashierGetByCode = (
  data: PayCashierGetByCodeParams,
): YTRequest<PayCashierGetByCodeDTO> => {
  return {
    url: '/fund/pay/cashier/get/by/code',
    data,
  };
};

/** 金融-账户中心-收银台支付 */
export const fundPayCashierPay = (
  data: PayCashierPayParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/pay/cashier/pay',
    data,
  };
};
