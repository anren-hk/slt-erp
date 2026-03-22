import type { YTRequest } from '@slt/net';
import type {
  CloudWarehouseApplyOwnerParams,
  CloudWarehouseDockingConfigDTO,
  CloudWarehouseDockingCreateCloudWarehouseOwnerNoDTO,
  CloudWarehouseDockingDTO,
  CloudWarehouseDockingListParams,
  CloudWarehouseDockingOwnerSelectInputDTO,
  CloudWarehouseDockingSaveCloudWarehouseParams,
  CloudWarehouseDockingSaveOwnerClaimSubmitParams,
  CloudWarehouseDockingSaveOwnerParams,
  CloudWarehouseDockingSummaryDTO,
  CloudWarehouseMappingLogisticsDetailDTO,
  CloudWarehouseMappingProductBatchConfirmAsyncParams,
  CloudWarehouseMappingProductDetailDTO,
} from './cloud.interface';

/**
 * 云仓列表/货主列表
 */
export const cloudWarehouseDockingList = (
  data: CloudWarehouseDockingListParams,
): YTRequest<CloudWarehouseDockingDTO[]> => {
  return {
    url: '/basic/cloud/warehouse/docking/list',
    data,
  };
};
/**
 * 云仓数据统计
 */
export const cloudWarehouseDockingSummary = (data: {
  /**
   * 配置类型 1-wms 2-oms
   */
  appKeyConfigType: string;
  /**
   * 云仓ID
   */
  dockingId: string;
  /**
   * 结束日期
   */
  endTime: string;
  /**
   * 起始日期
   */
  startTime: string;
  /**
   * 仓库id
   */
  warehouseId: string;
}): YTRequest<CloudWarehouseDockingSummaryDTO> => {
  return {
    url: '/basic/cloud/warehouse/docking/summary',
    data,
  };
};

/** 物流映射列表 */
export const cloudWarehouseMappingLogisticsListApi =
  '/basic/cloud/warehouse/mapping/logistics/page/list';

/** 物流映射新增or更新 */
export const cloudWarehouseMappingLogisticsSave = (data: {
  id?: string;
  cloudWarehouseId?: string;
  userLogisticsId?: string;
  cloudWarehouseLogisticsNo?: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/mapping/logistics/create/or/update',
    data,
  };
};

/** 物流映射删除 */
export const cloudWarehouseMappingLogisticsDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/mapping/logistics/delete',
    data,
  };
};

/** 商品映射列表 */
export const cloudWarehouseMappingGoodsListApi =
  '/basic/cloud/warehouse/mapping/product/page/list';

/** 商品映射新增or更新 */
export const cloudWarehouseMappingGoodsSave = (data: {
  id?: string;
  cloudWarehouseId?: string;
  skuNo?: string;
  cloudWarehouseSkuNo?: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/mapping/product/create/or/update',
    data,
  };
};

/** 商品映射删除 */
export const cloudWarehouseMappingGoodsDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/mapping/product/delete',
    data,
  };
};

/** 获取商品推送云仓数据 */
export const cloudWarehousePushGoodsPre = (data: {
  id?: string;
}): YTRequest<{
  unSyncProduct: number;
  waitUpdateProduct: number;
}> => {
  return {
    url: '/basic/cloud/warehouse/mapping/product/push/pre',
    data,
  };
};

/** 商品推送云仓---确认 */
export const cloudWarehousePushGoodsConfirm = (data: {
  configType: string;
  cloudWarehouseId: string;
  pushType: number;
  skuIdList?: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/mapping/product/push/confirm/async',
    data,
  };
};

/** 新增云仓---系统仓库下拉列表 */
export const cloudWarehouseDockingSaveCloudWarehouseSysWarehouseList = (data?: {
  /** 搜索关键词 */
  searchKey?: string;
  /** 数据权限控制标识 */
  permission?: boolean;
}): YTRequest<Array<{ id: string; warehouseName: string }>> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/cloud/warehouse/docking/save/cloud/warehouse/sysWarehouse/list${permission ? '/permission' : ''}`,
    data: params,
  };
};

/** 货主申请---判断是否能够申请 */
export const cloudWarehouseDockingSaveCloudWarehouseApplyOwner = (
  data: CloudWarehouseApplyOwnerParams,
): YTRequest<{
  warehouseName: string;
  appName: string;
  appKey: string;
}> => {
  return {
    url: '/basic/cloud/warehouse/docking/save/cloud/warehouse/apply/owner',
    data,
  };
};

/** 货主申请---提交申请 */
export const cloudWarehouseDockingSaveCloudWarehouseApplyOwnerConfirm = (
  data: CloudWarehouseApplyOwnerParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/docking/save/cloud/warehouse/apply/owner/confirm',
    data,
  };
};

/** 新增、更新云仓 */
export const cloudWarehouseDockingSaveCloudWarehouse = (
  data: CloudWarehouseDockingSaveCloudWarehouseParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/docking/save/cloud/warehouse',
    data,
  };
};

/** 新增货主---所属仓库下拉列表 */
export const cloudWarehouseDockingSaveOwnerWarehouseList = (params: {
  /** 搜索关键词 */
  searchKey?: string;
  /** 数据权限控制标识 */
  permission?: boolean;
}): YTRequest<Array<{ id: string; warehouseName: string }>> => {
  const { permission = true, ...restParams } = params;
  return {
    url: `/basic/cloud/warehouse/docking/save/owner/warehouse/list${permission ? '/permission' : ''}`,
    data: restParams,
  };
};

/** 新增、更新货主 */
export const cloudWarehouseDockingSaveOwner = (
  data: CloudWarehouseDockingSaveOwnerParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/docking/save/owner',
    data,
  };
};

/** 货主认领---提交申请 */
export const cloudWarehouseDockingSaveOwnerClaimSubmit = (
  data: CloudWarehouseDockingSaveOwnerClaimSubmitParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/docking/save/owner/claim/submit',
    data,
  };
};

/** 查询单个配置 */
export const cloudWarehouseDockingConfigQuery = (data: {
  id: string;
}): YTRequest<CloudWarehouseDockingConfigDTO> => {
  return {
    url: '/basic/cloud/warehouse/docking/config/query',
    data,
  };
};

/** 物流映射详情 */
export const cloudWarehouseMappingLogisticsDetail = (data: {
  id: string;
}): YTRequest<CloudWarehouseMappingLogisticsDetailDTO> => {
  return {
    url: '/basic/cloud/warehouse/mapping/logistics/detail',
    data,
  };
};

/** 商品映射详情 */
export const cloudWarehouseMappingProductDetail = (data: {
  id: string;
}): YTRequest<CloudWarehouseMappingProductDetailDTO> => {
  return {
    url: '/basic/cloud/warehouse/mapping/product/detail',
    data,
  };
};

/** 订单发货 */
export const cloudWarehouseOrderDelivery = (data: {
  appKeyConfigType: string;
  warehouseId: string;
  startTime: string;
  endTime: string;
}): YTRequest<{
  pendingApprove?: number;
  pushed?: number;
  shipping?: number;
  shipped?: number;
}> => {
  return {
    url: '/basic/cloud/warehouse/docking/order/delivery/query',
    data,
  };
};

/** 失败监控 */
export const cloudWarehouseFailureMonitor = (data: {
  appKeyConfigType: string;
  warehouseId: string;
  startTime: string;
  endTime: string;
}): YTRequest<{
  orderPushFailure?: number;
  afterSalesPushFailure?: number;
  shippedFail?: number;
  afterSalesReceiveFailure?: number;
  cancelFailure?: number;
}> => {
  return {
    url: '/basic/cloud/warehouse/docking/failure/monitor/query',
    data,
  };
};

/** 超时预警 */
export const cloudWarehouseTimeoutWarning = (data: {
  appKeyConfigType: string;
  warehouseId: string;
  startTime: string;
  endTime: string;
}): YTRequest<{
  deliveryTimeout?: number;
  receiptTimeout?: number;
}> => {
  return {
    url: '/basic/cloud/warehouse/docking/timeout/warning/query',
    data,
  };
};

/** 售后收货 */
export const cloudWarehouseAfterSaleReceive = (data: {
  appKeyConfigType: string;
  warehouseId: string;
  startTime: string;
  endTime: string;
}): YTRequest<{
  waitReceive?: number;
}> => {
  return {
    url: '/basic/cloud/warehouse/docking/after/sale/receive/query',
    data,
  };
};

/** 启用/禁用云仓 */
export const cloudWarehouseDockingEnable = (data: {
  configType: string;
  id: string;
  enable: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/docking/docking/enable',
    data,
  };
};

/**云仓控制台-货主配置-通过仓库id创建货主编码 */
export const cloudWarehouseDockingCreateCloudWarehouseOwnerNo = (data: {
  /**仓库id */
  warehouseId: string;
}): YTRequest<CloudWarehouseDockingCreateCloudWarehouseOwnerNoDTO> => {
  return {
    url: '/basic/cloud/warehouse/docking/create/cloud/warehouse/ownerNo',
    data,
  };
};

/**货主下拉框 */
export const cloudWarehouseDockingOwnerSelectInput = (data?: {
  searchKey?: string;
}): YTRequest<CloudWarehouseDockingOwnerSelectInputDTO> => {
  return {
    url: '/basic/cloud/warehouse/docking/owner/select/input',
    data,
  };
};

/**商品推送至云仓 */
export const cloudWarehouseMappingProductBatchConfirmAsync = (
  data: CloudWarehouseMappingProductBatchConfirmAsyncParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/cloud/warehouse/mapping/product/batch/push/confirm/async',
    data,
  };
};
