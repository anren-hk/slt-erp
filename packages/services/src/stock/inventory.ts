import type { YTRequest } from '@slt/net';
import type { CommonTableResultVO } from '../common.types';
import type {
  InventoryOpeningDetailVO,
  InventoryOpeningUpdateFailVO,
  InventoryOpeningVO,
  RecalculationTaskQueryProgressParams,
  StockInventoryOpeningDetailParams,
  StockInventoryOpeningImportParams,
  StockInventoryOpeningListQueryParams,
  StockInventoryOpeningTotalDataVO,
  StockInventoryOpeningUpdateParams,
  RecalculationTaskManualDTO,
} from './inventory.types';
import type { CheckResultParams } from '../bill/purchase.interface';

/** 期初库存列表 */
export const stockInventoryOpeningListQueryUrl =
  '/stock/inventory/opening/list/query';

/** 期初库存列表 */
export const stockInventoryOpeningListQuery = (
  data: StockInventoryOpeningListQueryParams,
): YTRequest<CommonTableResultVO<InventoryOpeningVO>> => ({
  url: stockInventoryOpeningListQueryUrl,
  data,
});

/** 期初库存详情获取 */
export const stockInventoryOpeningDetail = (
  data: StockInventoryOpeningDetailParams,
): YTRequest<Array<InventoryOpeningDetailVO>> => ({
  url: '/stock/inventory/opening/detail',
  data,
});

/** 期初库存详情更新 */
export const stockInventoryOpeningUpdate = (
  data: Array<StockInventoryOpeningUpdateParams>,
): YTRequest<Array<InventoryOpeningUpdateFailVO>> => ({
  url: '/stock/inventory/opening/update',
  data,
});

/** 期初库存汇总 */
export const stockInventoryOpeningTotalData = (
  data: StockInventoryOpeningListQueryParams,
): YTRequest<StockInventoryOpeningTotalDataVO> => ({
  url: '/stock/inventory/opening/total/data',
  data,
});

/** 期初库存汇总 */
export const stockInventoryOpeningImport = (
  data: StockInventoryOpeningImportParams,
): YTRequest<boolean> => ({
  url: '/stock/inventory/opening/import',
  data,
});

/** 手工重算前检查 */
export const stockInventoryRecalculationTaskCheckManualRecalculation =
  (): YTRequest<CheckResultParams> => ({
    url: '/stock/inventory/recalculation/task/check/manual/recalculation',
    data: {},
  });

/** 手工重算校验 */
export const stockInventoryRecalculationTaskManualRecalculation =
  (): YTRequest<RecalculationTaskManualDTO> => ({
    url: '/stock/inventory/recalculation/task/manual/recalculation',
    data: {},
  });

/** 查询手工重算执行进度 */
export const stockInventoryRecalculationTaskQueryRecalculationProgress = (
  data: RecalculationTaskQueryProgressParams,
): YTRequest<{ completeTaskNum: number }> => ({
  url: '/stock/inventory/recalculation/task/query/recalculation/progress',
  data,
});

/** 期初库存 导入商品期初、修改期初 操作前检查 */
export const stockInventoryRecalculationTaskCheckManualRecalculationExecuting =
  (): YTRequest<CheckResultParams> => ({
    url: '/stock/inventory/recalculation/task/check/manual/recalculation/executing',
    data: {},
  });
