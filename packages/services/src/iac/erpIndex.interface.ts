export type CommonFunctionsListDTO = {
  id: string | number;
  resourceId: string;
  resourceName?: string;
  iconCode?: string;
  sort: number;
  pagePath?: string;
};

export interface OrderAgencyData {
  exception?: number;
  notDelivery?: number;
  pendingApprove?: number;
  timeoutDelivery?: number;
  deliveryFailed?: number;
  qimenInvokeFailed?: number;
  nearTimeoutDelivery?: number;
  summaryDate?: string;
}

export interface AfterSalesAgencyData {
  exception?: number;
  pendingDelivery?: number;
  pendingApprove?: number;
  afterSaleTimeout?: number;
}

export interface CustomerCooperationData {
  distributionPending?: number;
  merchantPending?: number;
}

export interface TodayOrderDataDTO {
  /** 订单类型: 1-自营订单,2-分销订单,3-代销订单,4-供货订单 */
  orderType: number;
  /** 订单数量 */
  orderCount: number;
  /** 已发货数量 */
  deliveryCount: number;
  /** 销售金额 */
  saleAmount: number;
}

export interface TodayOrderDataResponse {
  data: TodayOrderDataDTO[];
  refreshTime?: string;
}
