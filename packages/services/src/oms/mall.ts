import { type YTRequest } from '@slt/net';
import type {
  MallOrderGoodsListResult,
  MallOrderListPageParams,
  MallOrderListPageResult,
  MallOrderTotalDataResponse,
  OmsMallOrderAsyncManualOrderDownloadParams,
  OmsSaleOrderReceiveInfoDecryptParams,
} from './mall.interface';
import type {
  BatchOperationResultVO,
  CommonTableResultVO,
} from '../common.types';

/**原始订单列表 */
export const omsMallOrderListPage = (
  data?: MallOrderListPageParams,
): YTRequest<CommonTableResultVO<MallOrderListPageResult>> => {
  return {
    url: '/oms/mall/order/list/page',
    data,
  };
};

/**原始订单列表，数据合计 */
export const omsMallOrderTotalDataService = (
  data?: MallOrderListPageParams,
): YTRequest<MallOrderTotalDataResponse> => {
  return {
    url: '/oms/mall/order/total/data',
    data,
  };
};

/**原始订单-商品详情列表 */
export const omsMallOrderListId = (data?: {
  mallOrderId: string;
}): YTRequest<MallOrderGoodsListResult[]> => {
  return {
    url: '/oms/mall/order/list/mall/order/id',
    data,
  };
};

/**手工下载订单 */
export const omsMallOrderAsyncManualOrderDownload = (
  data?: OmsMallOrderAsyncManualOrderDownloadParams,
): YTRequest<{
  mallOrderTransfer: number;
}> => {
  return {
    url: '/oms/mall/order/async/manual/order/download',
    data,
  };
};

/**批量转单 */
export const omsMallOrderBatchTransferOrder = (data?: {
  mallOrderIdList: string[];
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/mall/order/batch/transfer/order',
    data,
  };
};

/** 批量转单(异步) */
export const omsMallOrderBatchAsyncTransferOrder = (data?: {
  mallOrderIdList: string[];
}): YTRequest<string> => {
  return {
    url: '/oms/mall/order/batch/async/transfer/order',
    data,
  };
};

/**密文解密 */
export const omsMallOrderReceiveInfoDecrypt = (
  data?: OmsSaleOrderReceiveInfoDecryptParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/mall/order/receive/info/decrypt',
    data,
  };
};

/**密文解密 */
export const omsSaleOrderReceiveInfoDecrypt = (
  data?: OmsSaleOrderReceiveInfoDecryptParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/receive/info/decrypt',
    data,
  };
};

/***密文解密 - 售后*/

export const omsAfterSaleOrderReceiveInfoDecrypt = (data?: {
  decryptType: number;
  afterSaleOrderId?: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/after/sale/order/receive/info/decrypt',
    data,
  };
};
