/***
 * @description 订单详情
 * @lastModifiedBy hyi 2024/12/10 10:08:09
 */
import type { YTRequest } from '@slt/net';
import type {
  OrderData,
  OmsOrderSalesDetailtParams,
  OmsOrderSalesChangeWareHouseParams,
  OmsOrderSalesChangeAddressParams,
  OmsOrderSalesActionsParams,
  ChangeLogisticsParams,
  UpdateTagParams,
  UpdateFlagOrRemarkParams,
  OmsOrderSalesAddGoodsParams,
  OmsOrderSalesAddGiftParams,
  OmsOrderCancelOrReverseParams,
  OmsOrderSalesDetailReplaceGoodsParams,
  OmsOrderSalesDetailReplaceGiftParams,
  OmsOrderDetailCancelReasonDTO,
  OmsOrderReshipmentParams,
  OmsSaleOrderGoodsChangeMultiParams,
} from './detail.interface';
import type { BatchOperationResultVO } from '@slt/services';
/** 销售订单-订单详情 */
export const omsOrderDetail = (
  params: OmsOrderSalesDetailtParams,
): YTRequest<OrderData> => {
  return {
    url: '/oms/sale/order/detail',
    data: params,
  };
};
/** 销售订单-更换仓库 */
export const omsOrderModifyWarehouse = (
  params: OmsOrderSalesChangeWareHouseParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/modify/warehouse',
    data: params,
  };
};

/** 销售订单-更换物流 */
export const omsOrderModifyLogistics = (
  params: ChangeLogisticsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/modify/logistics',
    data: params,
  };
};

/** 销售订单-更换地址 */
export const omsOrderModifyAddress = (
  params: OmsOrderSalesChangeAddressParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/address/change',
    data: params,
  };
};

/** 销售订单-新增标签 */
export const omsOrderAddTag = (
  params: UpdateTagParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/order/tags',
    data: params,
  };
};

/** 销售订单-新增标签(异步) */
export const omsOrderAddAsyncTag = (
  params: UpdateTagParams,
): YTRequest<string> => {
  return {
    url: '/oms/order/async/tags',
    data: params,
  };
};

/** 销售订单-移除标签 */
export const omsOrderRemoveTag = (
  params: UpdateTagParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/order/remove/tags',
    data: params,
  };
};

/** 销售订单-单个修改订单旗帜与备注,旗帜与备注至少修改一项 */
export const omsOrderUpdateFlagOrRemark = (
  params: UpdateFlagOrRemarkParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/order/flag/single/modify',
    data: params,
  };
};

/** 销售订单-单个修改系统备注*/
export const omsOrderDetailUpdateSystemRemark = (
  params: UpdateFlagOrRemarkParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/order/flag/remark/modify',
    data: params,
  };
};

/***销售订单-操作-审核 */
export const omsOrderDetailApprove = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/confirm',
    data: params,
  };
};
/***销售订单-操作-反审核 */
export const omsOrderDetailReverseApprove = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/anti/confirm',
    data: params,
  };
};
/***销售订单-操作-转异常 */
export const omsOrderDetailConvertToExceptionOrder = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/transfer/exception',
    data: params,
  };
};
/***销售订单-操作-取消异常 */
export const omsOrderDetailCancelException = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/cancel/exception',
    data: params,
  };
};

/***销售订单-商品-取消订单原因 */
export const omsOrderDetailCancelReason = (): YTRequest<
  OmsOrderDetailCancelReasonDTO[]
> => {
  return {
    url: '/oms/sale/order/cancel/reason/query',
  };
};
/***销售订单-操作-取消订单 */
export const omsOrderDetailCancelOrder = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/cancel',
    data: params,
  };
};
/***销售订单-操作-反取消订单 */
export const omsOrderDetailReverseCancelOrder = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/cancel/reverse',
    data: params,
  };
};
/***销售订单-操作-撤销已发货 */
export const omsOrderDetailRevokeShipped = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/termination',
    data: params,
  };
};
/***销售订单-商品-新增商品 */
export const omsOrderDetailAddGoods = (
  params: OmsOrderSalesAddGoodsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/add',
    data: params,
  };
};
/***销售订单-商品-新增赠品 */
export const omsOrderDetailAddGift = (
  params: OmsOrderSalesAddGiftParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/gift/add',
    data: params,
  };
};

/***销售订单-商品-更换赠品 */
export const omsOrderDetailExchangeGift = (
  params: OmsOrderSalesDetailReplaceGiftParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/change/gift ',
    data: params,
  };
};
/***销售订单-商品-更换商品数量 金额 */
export const omsOrderDetailChangeAmount = (
  params: OmsOrderSalesDetailReplaceGoodsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/change/amount',
    data: params,
  };
};
/***销售订单-商品-删除商品 */
export const omsOrderDetailDeleteGoods = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/delete',
    data: params,
  };
};
/***销售订单-商品-终止发货 */
export const omsOrderDetailTermination = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/termination',
    data: params,
  };
};
/***销售订单-商品-取消终止 */
export const omsOrderDetailCancelTermination = (
  params: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/close/termination',
    data: params,
  };
};

/***销售订单-操作-重新发货 */
export const omsOrderReshipmentOrder = (
  params: OmsOrderReshipmentParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/delivery/re/handling',
    data: params,
  };
};

/**订单换商品-一换多 */
export const omsSaleOrderGoodsChangeMulti = (
  params: OmsSaleOrderGoodsChangeMultiParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/goods/change/multi',
    data: params,
  };
};
