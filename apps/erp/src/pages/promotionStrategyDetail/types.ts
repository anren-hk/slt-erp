import type { CommonRecord } from '@slt/base-utils';
import type { BasicPromotionStrategyCreateDTO } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type IFormData = {
  name: string;
  description?: string;
  gmtRange: [Dayjs, Dayjs];
  participatingGoods?: Array<ParticipatingGoodsVO>;
  packageRules?: Array<PackageRule>;
  packageType: number;
  targetUsers?: Array<TargetUserDetailVO>;
  targetType: number;
  type: string;
};

export type PackageRule = {
  frontKey: string;
  count: number;
  price: number;
};

export type RuleContentType = {
  participatingGoodsList?: Array<ParticipatingGoodsVO>;
  packageRule?: {
    type: number;
    details?: Array<PackageRule>;
  };
  targetUsers: {
    type: number;
    details: Array<TargetUserDetailVO>;
  };
};

export type ParticipatingGoodsVO = CommonRecord & {
  goodsSpuId: string | undefined;
  goodsSpuNo: string | undefined;
  goodsSpuName: string | undefined;
  goodsSkuId: string | undefined;
  goodsSkuNo: string | undefined;
  goodsSkuName: string | undefined;
  standardPrice: number | undefined;
  price: number | undefined;
  basicDistributionPrice: number | undefined;
  pic: string | undefined;
  pricingPrice: number | undefined;
};

export type TargetUserDetailVO = {
  id: string;
  name: string;
  level: number | undefined;
  no?: string;
};

export type PromotionStrategyDetailContentProps = {
  type: 'add' | 'edit' | 'copy';
  ruleId?: string;
};

export type ConfirmDuplicatedRulesRef = {
  show: (
    list: BasicPromotionStrategyCreateDTO['clashPromotionStrategyList'],
  ) => void;
};
