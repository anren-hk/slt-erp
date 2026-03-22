import type { YTRequest } from '@slt/net';
import type {
  BasicDistributionSettingResponse,
  BasicDistributionSettingUpdateRequest,
  BasicInventorySettingResponse,
  BasicSupplySettingResponse,
  BasicSupplySettingUpdateRequest,
  DeliverConfigSelectResponse,
  DeliverConfigUpdateParams,
  PurchaseConfigQueryResponse,
  PurchaseConfigSaveParams,
  TransferConfigQueryResponse,
  TransferConfigSaveParams,
} from './systemConfig.type';

/** 获取分销设置 */
export const basicDistributionSettingGet =
  (): YTRequest<BasicDistributionSettingResponse> => ({
    url: '/basic/config/distributor',
    method: 'GET',
  });

/** 更新分销设置 */
export const basicDistributionSettingUpdate = (
  data: BasicDistributionSettingUpdateRequest,
): YTRequest<string> => ({
  url: '/basic/config/distributor',
  data,
});

/** 获取供销设置 */
export const basicSupplySettingGet =
  (): YTRequest<BasicSupplySettingResponse> => ({
    url: '/basic/config/supplier',
    method: 'GET',
  });

/** 更新供销设置 */
export const basicSupplySettingUpdate = (
  data: BasicSupplySettingUpdateRequest,
): YTRequest<string> => ({
  url: '/basic/config/supplier',
  data,
});

/** 获取库存设置 */
export const basicInventorySettingGet =
  (): YTRequest<BasicInventorySettingResponse> => ({
    url: '/stock/config/query',
  });

/** 更新库存设置 */
export const basicInventorySettingUpdate = (
  data: BasicInventorySettingResponse,
): YTRequest<boolean> => ({
  url: '/stock/config/save',
  data,
});

/** ---------------------------------采购设置----------------------------------------- */
/** 获取采购设置 */
export const purchaseConfigQueryService =
  (): YTRequest<PurchaseConfigQueryResponse> => ({
    url: '/stock/purchase/config/query',
    method: 'GET',
  });

/** 更新采购设置 */
export const purchaseConfigSaveService = (
  data: PurchaseConfigSaveParams,
): YTRequest<boolean> => ({
  url: '/stock/purchase/config/save',
  data,
});
/** ---------------------------------调拨设置----------------------------------------- */
/** 获取调拨设置 */
export const transferConfigQueryService =
  (): YTRequest<TransferConfigQueryResponse> => ({
    url: '/stock/transfer/config/query',
    method: 'GET',
  });
/** 更新调拨设置 */
export const transferConfigSaveService = (
  data: TransferConfigSaveParams,
): YTRequest<boolean> => ({
  url: '/stock/transfer/config/save',
  data,
});

/** ---------------------------------发货设置----------------------------------------- */
/** 获取发货设置 */
export const deliverConfigSelectService =
  (): YTRequest<DeliverConfigSelectResponse> => ({
    url: '/oms/deliver/config/select',
    method: 'GET',
  });
/** 更新发货设置 */
export const deliverConfigUpdateService = (
  data: DeliverConfigUpdateParams,
): YTRequest<boolean> => ({
  url: '/oms/deliver/config/update',
  data,
});
