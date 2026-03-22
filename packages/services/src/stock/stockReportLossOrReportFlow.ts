import type { YTRequest } from '@slt/net';
import type {
  BasicWarehouseSelectInputNoQimenParams,
  LossSpillBillBatchDeleteParams,
  LossSpillBillCreateUpdateParams,
  LossSpillBillDeleteParams,
  LossSpillBillDetailList,
  LossSpillBillListParams,
  StockLossSpillBillDetailDTO,
} from './stockReportLossOrReportFlow.type';
import type { CheckResultParams } from '../bill/purchase.interface';
import type { BatchOperationResultVO } from '../common.types';

/** 新增或更新报损、报溢单*/
export const lossSpillBillCreateUpdate = (
  data: LossSpillBillCreateUpdateParams,
): YTRequest<boolean> => {
  return {
    url: `/stock/loss/spill/bill/create/update`,
    data,
  };
};

/**新增或更新报损、报溢单校验 */
export const lossSpillBillCheckCreateOrUpdate = (
  data: LossSpillBillCreateUpdateParams,
): YTRequest<CheckResultParams> => {
  return {
    url: `/stock/loss/spill/bill/check/create/or/update`,
    data,
  };
};

/**删除报损/报溢单据 */
export const lossSpillBillDelete = (
  data: LossSpillBillDeleteParams,
): YTRequest<boolean> => {
  return {
    url: `/stock/loss/spill/bill/delete`,
    data,
  };
};

/**批量删除报损/报溢单据 */
export const lossSpillBillBatchDelete = (
  data: LossSpillBillBatchDeleteParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: `/stock/loss/spill/bill/batch/delete`,
    data,
  };
};

/**删除报溢单校验 */
export const lossSpillBillDeleteCheck = (
  data: LossSpillBillDeleteParams,
): YTRequest<CheckResultParams> => {
  return {
    url: `/stock/loss/spill/bill/delete/check`,
    data,
  };
};

/**单据列表 */
export const lossSpillBillList = (
  data?: LossSpillBillListParams,
): YTRequest<LossSpillBillDetailList[]> => {
  return {
    url: `/stock/loss/spill/bill/list`,
    data,
  };
};

/**单据详情 */
export const lossSpillBillDetail = (
  data: LossSpillBillDeleteParams,
): YTRequest<StockLossSpillBillDetailDTO> => {
  return {
    url: `/stock/loss/spill/bill/detail`,
    data,
  };
};

/**单据详情 */
export const stockLossSpillBillDetailList = (
  data: LossSpillBillDeleteParams,
): YTRequest<LossSpillBillDetailList[]> => {
  return {
    url: `/stock/loss/spill/bill/detail/list`,
    data,
  };
};

/**保损单、报溢单的仓库下拉 */
export const basicWarehouseSelectInputNoQimen = (
  data?: BasicWarehouseSelectInputNoQimenParams,
): YTRequest<{
  key: string;
  value: string;
}> => {
  return {
    url: '/basic/warehouse/select/input/no/cloud',
    data,
  };
};

/**报损、报溢单据编号重复校验 */
export const stockLossSpillBillBillNoRepeated = (data?: {
  id?: string;
  billNo?: string;
  billType: string;
  businessType: string;
}): YTRequest<CheckResultParams> => {
  return {
    url: `/stock/loss/spill/bill/bill/no/repeated`,
    data,
  };
};
