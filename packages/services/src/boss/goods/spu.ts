import type { YTRequest } from '@slt/net';

/**
 * 设置租户商品类型
 */
export const bossGoodsSpuTypeTenantRelationGrant = (data: {
  tenantId: string;
  goodsSpuTypeIdList: string[];
  showMoveMenu: boolean;
  openFinance: boolean;
  openEasyInvest?: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/boss/goods/spu/type/tenant/relation/grant',
    data,
  };
};

/** 后台-客户管理-获取已勾选的商品类型*/
export const bossGoodsSpuTypeTenantRelationQuery = (data?: {
  tenantId?: string;
  filterNotEnable?: number;
}): YTRequest<{ key: string; value: string; extra: string }[]> => {
  return {
    url: '/boss/goods/spu/type/tenant/relation/query',
    data: data ?? {},
  };
};

/***获取用户是否开启一键搬移功能 */
export const bossGoodsSpuTypeTenantRelationMoveMenuQuery = (data?: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/boss/goods/spu/type/tenant/relation/open/move',
    data,
  };
};
