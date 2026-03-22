import { type YTRequest } from '@slt/net';
import type {
  BatchDeleteStockSyncRuleRequest,
  BatchEnableDisableRequest,
  StockSyncRuleCreateOrUpdateRequest,
  StockRulesSyncPageDTO,
} from './stockRules.interface';
import type { BatchOperationResultVO } from '@slt/services';
/***
 * 库存同步规则创建或更新
 */
export const stockSyncRuleSaveOrUpdate = (
  data?: StockSyncRuleCreateOrUpdateRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/sync/rule/save/or/update',
    data,
  };
};
/***
 * 库存同步规则列表
 */
export const stockSyncRuleSList = (
  data?: StockSyncRuleCreateOrUpdateRequest,
): YTRequest<StockRulesSyncPageDTO> => {
  return {
    url: '/stock/sync/rule/page',
    data,
  };
};

/***
 * 删除库存同步规则
 */
export const stockSyncRulesDelete = (
  data?: BatchDeleteStockSyncRuleRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/sync/rule/delete/by/id',
    data,
  };
};
/***
 * 批量启用/停用
 */
export const stockSyncRulesEnableOrDisable = (
  data?: BatchEnableDisableRequest,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/sync/rule/batch/enable',
    data,
  };
};

/***
 * 根据ID查询库存同步规则
 *
 */
export const stockSyncRuleById = (
  data?: BatchDeleteStockSyncRuleRequest,
): YTRequest<StockSyncRuleCreateOrUpdateRequest> => {
  return {
    url: '/stock/sync/rule/get/by/id',
    data,
  };
};
