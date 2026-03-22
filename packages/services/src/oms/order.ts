import type { YTRequest } from '@slt/net';
import type {
  OmsOrderBatchRemarkModifyParams,
  OmsOrderTagListDTO,
  OmsOrderTenantMarkParams,
  OmsOrderTenantMarkQueryDTO,
  OmsOrderTransferDistributionParams,
} from './order.interface';
import type { BatchOperationResultVO } from '../common.types';

/**原始订单标签列表 */
export const omsOrderTagList = (params?: {
  tagName?: string;
  getAll?: boolean;
}): YTRequest<OmsOrderTagListDTO> => {
  return {
    url: '/oms/order/list',
    data: params,
  };
};

/**系统订单-批量转自发订单*/
export const omsOrderTransferSelf = (data?: {
  ids: string[];
}): YTRequest<any> => {
  return {
    url: '/oms/order/transfer/self',
    data,
  };
};

/**系统订单-批量转分销订单*/
export const omsOrderTransferDistribution = (
  data?: OmsOrderTransferDistributionParams,
): YTRequest<any> => {
  return {
    url: '/oms/order/transfer/distribution',
    data,
  };
};

/** 系统订单-批量转分销订单(异步) */
export const omsOrderTransferDistributionAsync = (
  data?: OmsOrderTransferDistributionParams,
): YTRequest<string> => {
  return {
    url: '/oms/order/transfer/distribution/async',
    data,
  };
};

/** 获取拆分订单策略默认值 */
export const omsOrderStrategySelectSplitDefaultValues = (): YTRequest<{
  tagExcludeList?: { tagId: string; tagName?: string }[];
}> => {
  return {
    method: 'GET',
    url: '/oms/order/strategy/select/split/default/values',
    data: {},
  };
};

/**批量修改系统备注 */
export const omsOrderBatchRemarkModify = (
  data: OmsOrderBatchRemarkModifyParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/order/batch/remark/modify',
    data,
  };
};

/** 批量修改系统备注(异步) */
export const omsOrderBatchRemarkModifyAsync = (
  data: OmsOrderBatchRemarkModifyParams,
): YTRequest<string> => {
  return {
    url: '/oms/order/batch/remark/modify/async',
    data,
  };
};

/** 获取供分销备注 */
export const omsOrderTenantMarkQuery = (
  orderId: string,
): YTRequest<OmsOrderTenantMarkQueryDTO[]> => {
  return {
    url: `/oms/order/tenant/mark/query/${orderId}`,
  };
};

/** 编辑供分销备注 */
export const omsOrderTenantMark = (
  data: OmsOrderTenantMarkParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/order/tenant/mark',
    data,
  };
};
