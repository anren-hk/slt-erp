import type { YTRequest } from '@slt/net';
import type {
  SaleOrderDeliveryBatchManualHandlingParams,
  SaleOrderDeliveryPageDTO,
  SaleOrderDeliveryPageParams,
  SaleOrderDeliveryTotalDataResponse,
} from './delivery.interface';

/**打单发货列表 */
export const omsSaleOrderDeliveryPage = (
  params?: SaleOrderDeliveryPageParams,
): YTRequest<SaleOrderDeliveryPageDTO> => {
  return {
    url: '/oms/sale/order/delivery/page',
    data: params,
  };
};
/**打单发货列表，表尾合计 */
export const omsSaleOrderDeliveryTotalDataService = (
  params?: SaleOrderDeliveryPageParams,
): YTRequest<SaleOrderDeliveryTotalDataResponse> => {
  return {
    url: '/oms/sale/order/delivery/total/data',
    data: params,
  };
};

/**批量发货 */
export const omsSaleOrderDeliveryBatchHandling = (params: {
  saleOrderIds: string[];
}): YTRequest<any> => {
  return {
    url: '/oms/sale/order/delivery/batch/handling',
    data: params,
  };
};

/** 批量发货(异步) */
export const omsSaleOrderDeliveryBatchHandlingAsync = (params: {
  saleOrderIds: string[];
}): YTRequest<string> => {
  return {
    url: '/oms/sale/order/delivery/batch/handling/async',
    data: params,
  };
};

/**批量手动发货 */
export const omsSaleOrderDeliveryBatchManualHandling = (
  params: SaleOrderDeliveryBatchManualHandlingParams,
): YTRequest<any> => {
  return {
    url: '/oms/sale/order/delivery/batch/manual/handling',
    data: params,
  };
};

/** 批量手动发货(异步) */
export const omsSaleOrderDeliveryBatchManualHandlingAsync = (
  params: SaleOrderDeliveryBatchManualHandlingParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/delivery/batch/manual/handling/async',
    data: params,
  };
};

/** 查询验货后自动发货的参数配置 */
export const omsDeliverConfigAutoShipAfterInspect = (): YTRequest<boolean> => {
  return {
    url: '/oms/deliver/config/auto/ship/after/inspect',
    data: {},
  };
};

/** 修改配置-验货后自动发货 */
export const omsDeliverConfigAutoShipAfterInspectUpdate = (data: {
  autoShipAfterInspect: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/oms/deliver/config/auto/ship/after/inspect/update',
    data,
  };
};
