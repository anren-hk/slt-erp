import type { YTRequest } from '@slt/net';
import type { FundBankCardBindParams, FundBankSelectDTO } from './card.type';

/** 金融-绑定银行卡 */
export const fundBankCardBind = (
  data: FundBankCardBindParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/bank/card/bind',
    data,
  };
};

/** 金融-解绑银行卡 */
export const fundBankCardUnbind = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/fund/bank/card/unbind',
    data,
  };
};

/** 金融-开户银行下拉 */
export const fundBankCardSelectInput = (data?: {
  searchKey?: string;
}): YTRequest<FundBankSelectDTO[]> => {
  return {
    url: '/fund/bank/card/select/input',
    data,
  };
};

/** 金融-银行卡省份下拉 */
export const fundBankCardSelectInputProvince = (
  bankId: string,
): YTRequest<FundBankSelectDTO[]> => {
  return {
    url: `/fund/bank/card/select/input/province/${bankId}`,
    method: 'GET',
  };
};

/** 金融-银行卡城市下拉 */
export const fundBankCardSelectInputCity = (data: {
  provinceName: string;
  bankId: string;
}): YTRequest<FundBankSelectDTO[]> => {
  return {
    url: `/fund/bank/card/select/input/city`,
    data,
    method: 'GET',
  };
};

/** 金融-银行支行下拉 */
export const fundBankCardSelectInputSubBank = (data: {
  bankId: string;
  provinceName: string;
  cityName: string;
}): YTRequest<FundBankSelectDTO[]> => {
  return {
    url: `/fund/bank/card/select/input/sub/bank`,
    data,
  };
};
