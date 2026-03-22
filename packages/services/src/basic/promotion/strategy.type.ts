import type { CommonRecord } from '@slt/base-utils';

export enum PromotionStrategyType {
  '指定商品打包促销价' = 1,
}

export type BasicPromotionStrategyCreateParams = {
  description?: string;
  enable?: number;
  endTime?: string;
  name?: string;
  ruleContent?: string;
  startTime?: string;
  type?: number;
};

export type BasicPromotionStrategyCreateDTO = {
  success: boolean;
  clashPromotionStrategyList?: Array<{
    promotionStrategyId: string;
    promotionStrategyName: string;
    targetId: string;
    targetName: string;
    targetType: number;
    promotionStrategyAffectSkuIdList: Array<string>;
    promotionStrategy: CommonRecord;
  }>;
};

export type BasicPromotionStrategyGetDTO = {
  name: string;
  type: number;
  enable: number;
  startTime: string;
  endTime: string;
  ruleContent: string;
  description?: string;
};
