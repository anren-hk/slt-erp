import type { YTRequest } from '@slt/net';
import type { CommonTableResultVO } from '../common.types';
import type {
  AddShopParams,
  BasicQueryShopListParams,
  BasicShopOverdueQueryDTO,
  BasicShopPullDownShowDTO,
  BasicShopPullDownShowParams,
  BasicRollMessageQueryDTO,
  BasicShopSearchInputDTO,
  BasicShopSearchInputParams,
  BasicShopTbAfterSaleQueryDTO,
  BasicSubShopQueryDTO,
  PlatformMappingDTO,
  QueryShopListDTO,
  ShopDetailItem,
  BasicShopPullDownShowByTenantIdDTO,
  BasicQueryDefaultAccountParams,
} from './shop.interface';

/*获取店铺列表 */
export const basicQueryShopList = (
  data: BasicQueryShopListParams & {
    /** 数据权限控制标识 */
    permission?: boolean;
  },
): YTRequest<CommonTableResultVO<QueryShopListDTO>> => {
  const { permission = true, ...params } = data;
  return {
    url: `/basic/shop/list${permission ? '/permission' : ''}`,
    data: params,
  };
};

/**新增/编辑店铺 */
export const basicAddOrEditShop = (data: AddShopParams) => {
  return {
    url: '/basic/shop/save',
    data,
  };
};

/**获取店铺详情 */
export const basicQueryShopDetail = (id: string): YTRequest<ShopDetailItem> => {
  return {
    url: `/basic/shop/get/${id}`,
  };
};

/**启用禁用店铺 */
export const basicEnableShop = (data?: { id?: string; enable: number }) => {
  return {
    url: '/basic/shop/enable',
    data,
  };
};

/**删除店铺 */
export const basicDeleteShop = (id?: string) => {
  return {
    url: `/basic/shop/delete/${id}`,
  };
};

/*解绑店铺 */
export const basicClearAuthorize = (data: {
  shopId: string;
  verificationCode: string;
  mobile: string;
}) => {
  return {
    url: `/basic/shop/unbind/auth`,
    data,
  };
};

/*获取授权链接 */
export const basicQueryAuthorizeUrl = (id?: string): YTRequest<string> => {
  return {
    url: `/basic/shop/generate/authorization/url/${id}`,
  };
};

/*订购服务链接 */
export const basicQuerySubscriptionUrl = (id?: string): YTRequest<string> => {
  return {
    url: `/basic/shop/generate/subscription/url/${id}`,
  };
};

/*获取平台代码映射查询 */
export const basicQueryPlatformMapping = (data?: {
  searchKey?: string;
}): YTRequest<PlatformMappingDTO[]> => {
  return {
    url: '/basic/shop/platform/mapping',
    data,
  };
};

/** 获取默认收款账户 */
export const basicQueryDefaultAccount = (data?: {
  searchKey?: string;
}): YTRequest<BasicQueryDefaultAccountParams> => {
  return {
    url: '/basic/finance/settle/account/search/input',
    data,
  };
};

/** 获取店铺下拉框数据源 */
export const basicShopSearchInput = (
  data?: BasicShopSearchInputParams & {
    /** 数据权限控制标识 */
    permission?: boolean;
  },
): YTRequest<BasicShopSearchInputDTO[]> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/shop/search/input${permission ? '/permission' : ''}`,
    data: params,
  };
};

/**
 * 同步店铺刷新时间
 */
export const basicUpdateDistributionSync = (data: {
  id: string;
  platformDistributionItemSyncTime: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/shop/update/distribution/sync',
    data,
  };
};

/*获取渠道对应平台类型下的店铺 */
export const basicQueryShopListAll = (
  data: BasicQueryShopListParams,
): YTRequest<CommonTableResultVO<QueryShopListDTO>> => {
  return {
    url: '/basic/shop/list/all',
    data,
  };
};

export const basicShopPullDownShow = (
  data: BasicShopPullDownShowParams & {
    /** 数据权限控制标识 */
    permission?: boolean;
  },
): YTRequest<BasicShopPullDownShowDTO[]> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/shop/pull/down/show${permission ? '/permission' : ''}`,
    data: params,
  };
};

/**淘宝（天猫）店铺查询 */
export const basicShopTbAfterSaleQuery = (data?: {
  shopName?: string;
}): YTRequest<BasicShopTbAfterSaleQueryDTO[]> => {
  return {
    url: '/basic/shop/tb/after/sale/query',
    data,
  };
};

/**淘宝（天猫）店铺子账号查询 */
export const basicSubShopQuery = (
  shopId: string,
): YTRequest<BasicSubShopQueryDTO[]> => {
  return {
    url: `/basic/sub/shop/query/${shopId}`,
    timeout: 60 * 1000,
  };
};

/**淘宝（天猫）店铺默认子账号设置 */
export const basicSubShopDefault = (id: string): YTRequest<boolean> => {
  return {
    url: `/basic/sub/shop/default/${id}`,
  };
};

/**淘宝（天猫）店铺默认子账号设置 */
export const basicSubShopGenerateAuthorizationUrl = (
  id: string,
): YTRequest<string> => {
  return {
    url: `/basic/sub/shop/generate/authorization/url/${id}`,
  };
};

/**当前店铺是否设置默认子账号 */
export const basicSubShopAllHasDefault = (data: {
  shopIds: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/sub/shop/all/has/default',
    data,
  };
};

/**过期店铺提醒查询 */
export const basicShopOverdueQuery = (): YTRequest<
  BasicShopOverdueQueryDTO[]
> => {
  return {
    url: '/basic/shop/overdue/query',
  };
};

/**滚动消息查询 */
export const basicRollMessageQuery = (): YTRequest<
  BasicRollMessageQueryDTO[]
> => {
  return {
    url: '/basic/roll/message/query',
  };
};

/**取消授权失效提醒 */
export const basicShopCancelNotify = (shopId: string): YTRequest<boolean> => {
  return {
    url: `/basic/shop/cancel/notify/${shopId}`,
  };
};

/** 根据租户id查询店铺下拉数据 */
export const basicShopPullDownShowByTenantId = (
  tenantId?: string,
): YTRequest<BasicShopPullDownShowByTenantIdDTO[]> => {
  return {
    url: `/basic/shop/pull/down/show${tenantId ? '/' + tenantId : ''}`,
  };
};

/** 平台支付宝授权取消授权 */
export const basicShopCancelAlipayAuthorization = (
  id: string,
): YTRequest<boolean> => {
  return {
    url: `/basic/shop/cancel/alipay/authorization/${id}`,
    method: 'GET',
  };
};

/** 获取支付宝授权地址 */
export const basicShopGenerateAlipayAuthorizationUrl = (
  id: string,
): YTRequest<string> => {
  return {
    url: `/basic/shop/generate/alipay/authorization/url/${id}`,
    method: 'GET',
  };
};

/** 拉取账单授权开关 */
export const basicShopCommSettingPlatformBillAuth = (data: {
  id: string;
  platformBillAuthStatus: number;
}): YTRequest<boolean> => {
  return {
    url: '/basic/shop/comm/setting/platform/bill/auth',
    data,
  };
};

/** 保存京东子账号 */
export const basicShopJdSaveSubShopId = (data: {
  id: string;
  subShopId: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/shop/jd/save/subShopId',
    data,
  };
};

/** 清空京东子账号 */
export const basicShopJdCancelAuth = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: `/basic/shop/jd/cancel/auth`,
    data,
  };
};
