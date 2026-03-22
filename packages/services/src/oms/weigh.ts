import { type YTRequest } from '@slt/net';
import type {
  OmsSaleOrderSettleWeighMatchOrderDTO,
  OmsSaleOrderSettleWeighPassParams,
  OmsSaleOrderSettleWeighPassDTO,
} from './weigh.interface';

/**根据物流单号查询订单信息 */
export const omsSaleOrderSettleWeighMatchOrder = (data: {
  logisticsNo: string;
}): YTRequest<OmsSaleOrderSettleWeighMatchOrderDTO> => {
  return {
    url: `/oms/sale/order/settle/weigh/match/order`,
    data,
  };
};

/**称重通过 */
export const omsSaleOrderSettleWeighPass = (
  data: OmsSaleOrderSettleWeighPassParams,
): YTRequest<OmsSaleOrderSettleWeighPassDTO> => {
  return {
    url: `/oms/sale/order/settle/weigh/pass`,
    data,
  };
};
