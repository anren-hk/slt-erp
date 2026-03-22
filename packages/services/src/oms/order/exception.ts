import type { YTRequest } from '@slt/net';
import type {
  BatchUpdateOrderExceptionParams,
  OmsOrderExceptionSpecifiedDTO,
} from './exception.interface';

/** 获取订单异常 */
export const omsOrderExceptionSpecifiedList = (params?: {
  exceptionName?: string;
  getAll?: boolean;
}): YTRequest<OmsOrderExceptionSpecifiedDTO> => {
  return {
    url: '/oms/order/exception/specified/list',
    data: params,
  };
};

/** 保存订单异常 */
export const omsOrderExceptionSave = (params: {
  exceptionName: string;
}): YTRequest<boolean> => {
  return {
    url: '/oms/order/exception/save',
    data: params,
  };
};

/** 批量修改订单异常优先级 */
export const omsOrderExceptionBatchUpdateOrder = (
  params?: BatchUpdateOrderExceptionParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/order/exception/batch/update/order',
    data: params,
  };
};

/**删除自定义异常标签 */
export const omsOrderExceptionDelate = (params: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/oms/order/exception/delete',
    data: params,
  };
};
