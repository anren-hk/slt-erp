import type { YTRequest } from '@slt/net';
/**
 * 获取平台类目属性
 */
export const getJDSpecialAttrsVal = (data: {
  platformCategoryId: string;
}): YTRequest<{ features: Record<string, string> }> => {
  return {
    url: '/basic/jd/rollout/invoke/category/feature',
    data,
  };
};

/**
 * 获取组件规则（主要是 sku 的京东价范围）
 */
export const getJDComponentRule = (data: {
  platformCategoryId: string;
  platformCategory3Id: string;
}): YTRequest<{
  data: {
    validateRuleList: {
      validateRule: number;
      validateType: string;
    }[];
  }[];
}> => {
  return {
    url: '/basic/jd/rollout/invoke/component/rule/query',
    data: {
      ...data,
      scene: 'pop',
      componentCodeList: ['SKU-JDPRICE'],
    },
  };
};
