import type { YTRequest } from '@slt/net';
import type { CommonTableResultVO } from '../common.types';
import type {
  BasicOpeningAccountPageQueryParams,
  BasicOpeningAccountUpdateParams,
  OpeningAccountVO,
} from './opening.types';

/** 期初账户余额列表 */
export const basicOpeningAccountPageQueryUrl =
  '/basic/opening/account/page/query';

/** 期初账户余额列表 */
export const basicOpeningAccountPageQuery = (
  data: BasicOpeningAccountPageQueryParams,
): YTRequest<CommonTableResultVO<OpeningAccountVO>> => ({
  url: basicOpeningAccountPageQueryUrl,
  data,
});

/** 修改期初账户余额 */
export const basicOpeningAccountUpdate = (
  data: BasicOpeningAccountUpdateParams,
): YTRequest<boolean> => ({
  url: '/basic/opening/account/update',
  data,
});

/** 期初账户余额汇总 */
export const basicOpeningAccountTotalData = (
  data: BasicOpeningAccountPageQueryParams,
): YTRequest<number> => ({
  url: '/basic/opening/account/total/data',
  data,
});
