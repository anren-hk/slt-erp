import type { YTRequest } from '@slt/net';
import type {
  RequestBasicMallDeductionQueryData,
  ResponseMallDeductionData,
  RequestUpdatePlatformDeductionData,
} from './mallDeduction.type.ts';
import type { CommonTableResultVO } from '../../common.types.js';

/** 商城扣费设置页面表格数据获取 */
export const basicMallDeductionQuery = (
  data?: RequestBasicMallDeductionQueryData,
): YTRequest<CommonTableResultVO<ResponseMallDeductionData>> => {
  return {
    url: '/basic/store/rate/config/list',
    data,
  };
};

/** 商城扣费设置页面，下载店铺类目 */
export const basicMallDeductionDownload = (id: string): YTRequest<string> => {
  return {
    url: `/basic/store/rate/config/category/download/${id}`,
  };
};

/** 商城扣费设置页面，修改平台扣点 */
export const basicMallDeductionUpdate = (
  data: RequestUpdatePlatformDeductionData,
): YTRequest<string> => {
  return {
    url: '/basic/store/rate/config/preserve/rate',
    data,
  };
};
