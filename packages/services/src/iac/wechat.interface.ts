export type IacWechatBindEmployeeParams = {
  /** 当前页面路由 */
  urlRoute: string;
  /** 职员id */
  employeeId: string | number;
};

export type IacWechatBindEmployeeCallbackParams =
  IacWechatBindEmployeeParams & {
    /** 微信扫码回调所需参数 */
    callback: { code?: string; state?: string };
  };

export type IacWechatBindCallbackParams = {
  /** 当前页面路由 */
  urlRoute: string;
  /** 微信扫码回调所需参数 */
  callback: { code?: string; state?: string };
};
