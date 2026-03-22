import { type YTRequest } from '@slt/net';
import {
  type BasicMatchingRuleBatchSaveOrUpdateParams,
  type BasicMatchingRuleListMatchingRuleDTO,
} from './matching.interface';

/**
 * 匹配规则列表
 */
export const basicMatchingRuleListMatchingRule = (): YTRequest<
  BasicMatchingRuleListMatchingRuleDTO[]
> => {
  return {
    url: '/basic/matching/rule/list/matching/rule',
    method: 'GET',
  };
};

/**
 * 批量新增or修改
 */
export const basicMatchingRuleBatchSaveOrUpdate = (
  data: BasicMatchingRuleBatchSaveOrUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/matching/rule/batch/save/or/update',
    data,
  };
};

/**店铺商品管理-对应规则配置 */
export const basicMatchingRulePlatformMatchingAutoRefreshGet =
  (): YTRequest<boolean> => {
    return {
      url: '/basic/matching/rule/platformMatching/autoRefresh/get',
      method: 'GET',
    };
  };
