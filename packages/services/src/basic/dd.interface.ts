import type { PlatformCategoryItem } from './platform.interface';

export interface DdRolloutInvokeSpuItemPropertyInfo {
  propertyId: string;
  propertyName: string;
  propertyType: string;
  propertyValues: Array<{
    valueId: string;
    valueName: string;
  }>;
}

export interface DdRolloutInvokeSpuItem {
  spuId: string;
  spuName: string;
  categoryLeafId: string;
  status: string;
  propertyInfos: DdRolloutInvokeSpuItemPropertyInfo[];
}

export interface DdRolloutInvokeListSpuDTO {
  categoryMap: Record<string, PlatformCategoryItem[]>;
  dataList: DdRolloutInvokeSpuItem[];
}

export interface DdRolloutInvokeProductUpdateRuleDTO {
  afterSaleRule: {
    supplyDayReturnRule: {
      options: Array<{ value: string; name: string }>;
    };
  };
}

export interface DdRolloutInvokeProductCatRecommendDTO {
  categoryDetail: {
    firstCid: string;
    firstCname: string;
    secondCid: string;
    secondCname: string;
    thirdCid: string;
    thirdCname: string;
    fourthCid: string;
    fourthCname: string;
  };
}
