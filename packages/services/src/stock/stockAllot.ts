import type { CheckResultParams } from '../bill/purchase.interface';
import type { BatchOperationResultVO } from '../common.types';
import type {
  AddOrUpdateAllotParam,
  AllotLogisticsInfo,
  GoodsDetail,
  ReceiverInfo,
  SenderInfo,
  TransferBillInfo,
  TransferBillList,
  TransferBillQueryParams,
} from './stockAllot.type';
import type { YTRequest } from '@slt/net';

// 调拨接口（出入使用一套）

// 新增、编辑调拨出库单校验
export const billTransferBillCheckCreateOrUpdate = (
  data: AddOrUpdateAllotParam,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/transfer/bill/check/create/or/update',
    data,
  };
};

//新增调拨单
export const billTransferBillCreate = (
  data: AddOrUpdateAllotParam,
): YTRequest<number> => {
  return {
    url: '/stock/transfer/bill/create',
    data,
  };
};

// 更新调拨单
export const billTransferBillUpdate = (
  data: AddOrUpdateAllotParam,
): YTRequest<boolean> => {
  return {
    url: '/stock/transfer/bill/update',
    data,
  };
};

// 调拨列表接口
export const billTransferBillPageQuery = (
  data?: TransferBillQueryParams,
): YTRequest<{ list: TransferBillList[] }> => {
  return {
    url: '/stock/transfer/bill/page/query',
    data,
  };
};

// 调拨商品详情列表
export const billTransferBillDetailPageQuery = (data: {
  billId: string;
}): YTRequest<{
  list: GoodsDetail[];
}> => {
  return {
    url: '/stock/transfer/bill/detail/page/query',
    data,
  };
};

export const stockTransferBillDetailNoControlCostPageQuery = (data: {
  billId: string;
}): YTRequest<{
  list: GoodsDetail[];
}> => {
  return {
    url: '/stock/transfer/bill/detail/no/control/cost/page/query',
    data,
  };
};

// 获取单个调拨单接口
export const billTransferBillQuery = (data: {
  id: string;
}): YTRequest<
  TransferBillInfo &
    ReceiverInfo &
    SenderInfo &
    AllotLogisticsInfo & { transferBillDetailList: GoodsDetail[] }
> => {
  return {
    url: '/stock/transfer/bill/query',
    data,
  };
};

// 批量删除调拨单接口

export const billTransferBillBatchDelete = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/transfer/bill/batch/delete',
    data,
  };
};

// 删除、编辑调拨单校验接口
export const billTransferBillCheckDeleteOrUpdate = (data: {
  id: string;
  checkType: number;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/transfer/bill/check/delete/or/update',
    data,
  };
};

// 单个调拨单删除接口
export const billTransferBillDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/transfer/bill/delete',
    data,
  };
};

// 单据取消
export const billTransferBillCancel = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/transfer/bill/cancel',
    data,
  };
};

// 单据推送云仓
export const billTransferBillPushCloudWarehouse = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/transfer/bill/push/cloud/warehouse',
    data,
  };
};
