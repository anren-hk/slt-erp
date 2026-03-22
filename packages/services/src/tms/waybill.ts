import type { YTRequest } from '@slt/net';
import type {
  QueryPrintParams,
  WaybillPrintDataDTO,
} from './waybill.interface';
import type { BatchOperationResultVO } from '../common.types';

/**获取电子面单 */
export const tmsWaybillCreateLogistics = (params: {
  orderIds: string[];
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/tms/waybill/create/logistics',
    data: params,
  };
};

/**清空单号 */
export const tmsWaybillClearLogistics = (params: {
  saleOrderIds: string[];
}): YTRequest<boolean> => {
  return {
    url: '/tms/waybill/clear/logistics',
    data: params,
  };
};

/**清空并回收单号 */
export const tmsWaybillRecycleLogistics = (params: {
  saleOrderIds: string[];
}): YTRequest<any> => {
  return {
    url: '/tms/waybill/recycle/logistics',
    data: params,
  };
};

/**打印物流单前置校验 */
export const tmsWaybillPrintDataPreCheck = (
  params: QueryPrintParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/tms/waybill/print/data/pre/check',
    data: params,
  };
};

/**获取物流公司对应的打印数量 */
export const tmsWaybillPrintDataLogisticsCount = (
  params: QueryPrintParams,
): YTRequest<any> => {
  return {
    url: '/tms/waybill/print/data/logistics/count',
    data: params,
  };
};

/**获取物流单打印数据 */
export const tmsWaybillPrintData = (
  params: QueryPrintParams,
): YTRequest<WaybillPrintDataDTO> => {
  return {
    url: '/tms/waybill/print/data',
    data: params,
  };
};
