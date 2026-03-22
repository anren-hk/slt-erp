import type { YTRequest } from '@slt/net';
import type {
  RequestExpiredModifyData,
  RequestExpiredQueryData,
  ResponseExpiredData,
} from './expired.type';

/** 超期应收款页面页面表格数据获取 */
export const basicExpiredQuery = (
  data?: RequestExpiredQueryData,
): YTRequest<ResponseExpiredData> => {
  return {
    url: '/stock/contrast/settlement/expired',
    data,
  };
};

/** 超期应收款页面，批量与单个修改到期时间 */
export const basicExpiredModifyUpdate = (
  data: RequestExpiredModifyData,
): YTRequest<boolean> => {
  return {
    url: '/stock/contrast/update/expired/time',
    data,
  };
};
