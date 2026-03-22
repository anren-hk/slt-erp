/**新增店铺弹窗类型 */
export enum BasicShopType {
  /**普通店铺 */
  SimpleShop = 1,
  /**面单店铺 */
  ExpressShop = 2,
}

export enum Step {
  /**店铺授权 */
  ShopAuthorization = 1,
  /**编辑店铺信息 */
  ShopFormInfo = 2,
}

/**授权类型 */
export enum ShopAuthType {
  /**订购服务授权 */
  OrderServicesAuth = 1,
  /**直接授权 */
  DirectAuth = 2,
  /**输入信息授权 */
  InputAuth = 3,
  /**无需授权 */
  NotRequireAuth = 4,
}

/**授权说明 */
export const AuthDescription: Partial<{
  [key in ShopAuthType]: string;
}> = {
  /**订购服务授权 */
  [ShopAuthType.OrderServicesAuth]: '服务订购成功后可在店铺管理申请返款；',
  /**直接授权 */
  [ShopAuthType.DirectAuth]: '无需订购服务，直接授权；',
  /**无需授权 */
  [ShopAuthType.NotRequireAuth]: '无需授权，直接创建店铺；',
};

/**平台对接类型 */
export enum DockingType {
  /**店铺 */
  Shop = BasicShopType.SimpleShop,
  /**面单 */
  Sheet = BasicShopType.ExpressShop,
  /**面单+店铺 */
  ShopSheet = 3,
}

export enum AutoDeliverType {
  /**付款超时 */
  PayTimeOut = 1,
  /**获取快递单 */
  GetExpressOrder = 2,
  /**打印快递单 */
  PrintExpressOrder = 3,

  /**发货超时 */
  DeliveryTimeOut = 4,
}
export const autoDeliverTypeOptions = [
  { label: '打印物流单', value: AutoDeliverType.PrintExpressOrder },
  { label: '获取面单号', value: AutoDeliverType.GetExpressOrder },
  { label: '付款超时', value: AutoDeliverType.PayTimeOut },
  { label: '发货超时', value: AutoDeliverType.DeliveryTimeOut },
];

/**视频号小店平台类型value */
export const platformTypeValueWx = 12;

/**店铺授权状态 */
export enum ShopAuthStatus {
  /**未授权 */
  Unauthorized = 0,
  /**已授权 */
  Authorized = 1,
  /**无需授权 */
  NoNeedAuthorized = 2,
  /**已过期 */
  Expired = 3,
}

export const AuthStatusTagColor: {
  [key in ShopAuthStatus]: string;
} = {
  /** 未授权 */
  [ShopAuthStatus.Unauthorized]: 'warning',
  /** 已授权 */
  [ShopAuthStatus.Authorized]: 'success',
  /** 无需授权 */
  [ShopAuthStatus.NoNeedAuthorized]: 'default',
  /** 已过期 */
  [ShopAuthStatus.Expired]: 'error',
};

/**实际店铺类型-传参 */
export enum ShopType {
  /**线上店铺 */
  OnlineShop = 1,
  /**线下店铺 */
  OfflineShop = 2,
  /**面单店铺 */
  ExpressShop = 3,
  // /** 奇门店铺 */
  // QiMenShop = 4,
}

/**线下店铺映射的code、value */
export const OfflineShop = {
  code: 'OFFLINE',
  value: 1,
};
