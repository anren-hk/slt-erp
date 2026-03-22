import type { YTRequest } from '@slt/net';

// Boss-首页查询首页用户统计-快照查
export const summaryGetUserData = (data: any): YTRequest<any> => {
  return {
    url: '/basic/index/summary/get/user/data',
    data,
  };
};

// Boss-首页商品统计-快照查
export const summaryGetGoodsSummary = (data: any): YTRequest<any> => {
  return {
    url: '/basic/index/summary/get/goods/summary',
    data,
  };
};
