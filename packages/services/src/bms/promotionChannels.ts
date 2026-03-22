import type { YTRequest } from '@slt/net';

// 推广渠道下拉列表
export const promotionChannelSelectInput = (data: any): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/select/input',
    data,
  };
};

// 新增或修改推广渠道
export const promotionChannelSaveOrUpdate = (data: any): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/save/or/update',
    data,
  };
};

// 渠道详情
export const promotionChannelDetail = (data: any): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/detail/by/id',
    data,
  };
};

// 启用或停用
export const promotionChannelEnable = (data: any): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/enable',
    data,
  };
};

//推广商城弹框详情
export const promotionChannelMallPopupDetail = (data: any): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/mall/popup',
    data,
  };
};

export const promotionChannelUserList = (data: any): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/page',
    data,
  };
};

//推广设置S
export const promotionChannelSetting = (data: any): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/setting',
    data,
  };
};

export const channelQueryLongLink = (shortCode: string): YTRequest<any> => {
  return {
    url: `/bms/anon/query/long/link/${shortCode}`,
    method: 'GET',
  };
};

export const distributionMallCheckCooperation = (data: any): YTRequest<any> => {
  return {
    url: `/bms/distribution/mall/check/cooperation`,
    data,
  };
};

export const supplierMerchantInviteDistributor = (
  data: any,
): YTRequest<any> => {
  return {
    url: `/basic/supplier/merchant/invite/distributor`,
    data,
  };
};

export const promotionChannelDetailList = '/bms/promotion/channel/record/page';

export const promotionChannelList = '/bms/promotion/channel/page';
