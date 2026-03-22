import type { YTRequest } from '@slt/net';
import type { BatchOperationResultVO } from '../../common.types';
import type {
  BasicPromotionStrategyCreateDTO,
  BasicPromotionStrategyCreateParams,
  BasicPromotionStrategyGetDTO,
} from './strategy.type';

/** 促销策略 列表 */
export const basicPromotionStrategyPageUrl = '/basic/promotion/strategy/page';

/** 促销策略 详情 */
export const basicPromotionStrategyGet = (data: {
  id: string;
}): YTRequest<BasicPromotionStrategyGetDTO> => ({
  url: '/basic/promotion/strategy/get',
  data,
});

/** 促销策略 新增 */
export const basicPromotionStrategyCreate = (
  data: BasicPromotionStrategyCreateParams,
): YTRequest<BasicPromotionStrategyCreateDTO> => ({
  url: '/basic/promotion/strategy/create',
  data,
});

/** 促销策略 更新 */
export const basicPromotionStrategyUpdate = (
  data: BasicPromotionStrategyCreateParams & {
    id: string;
  },
): YTRequest<BasicPromotionStrategyCreateDTO> => ({
  url: '/basic/promotion/strategy/update',
  data,
});

/** 促销策略 启用/停用 */
export const basicPromotionStrategyEnable = (data: {
  ids: string;
  enable: number;
}): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/promotion/strategy/enable',
  data,
});

/** 促销策略 列表 */
export const basicPromotionStrategyCopy = (data: {
  id: string;
}): YTRequest<boolean> => ({
  url: '/basic/promotion/strategy/copy',
  data,
});

/** 促销策略 删除 */
export const basicPromotionStrategyDelete = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/promotion/strategy/delete',
  data,
});
