import type { MarketQuerySelectedValue } from '@/components/biz';
import type { BmsHomepageMarketGoodsRecommendParams } from '@slt/services';

/**
 * 选品市场-商品查询页面 处理url上的请求参数，用于接口请求
 * @param search window.location.search
 * @returns params object
 */
export const formatParamsFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const paramsObj: BmsHomepageMarketGoodsRecommendParams = {};
  for (const [key, value] of params.entries()) {
    if (['categoryIdList', 'tagIdList'].includes(key)) {
      paramsObj[key] = [value.split(',').at(-1)];
    } else if (['bePriceControlled'].includes(key)) {
      paramsObj[key] = isNaN(value) ? value : Number(value);
    } else if (key === 'keyword') {
      paramsObj.searchKey = value;
    } else {
      paramsObj[key] = value;
    }
  }
  return paramsObj;
};

/** 选品市场-商品查询页面 处理url上的请求参数，用于marketQuery组件的初始值 */
export const formatInitialValueFormUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const paramsObj: MarketQuerySelectedValue = {};
  for (const [key, value] of params.entries()) {
    if (key === 'keyword') {
      continue;
    } else if (['categoryIdList'].includes(key)) {
      paramsObj[key] = value.split(',');
    } else if (['bePriceControlled'].includes(key)) {
      paramsObj[key] = [Number(value)];
    } else {
      paramsObj[key] = [value];
    }
  }

  return paramsObj;
};

export const formatParamsFromMarketQuery = (
  marketQueryValues: MarketQuerySelectedValue,
): Record<string, any> => {
  const queryValueArr = Object.entries(marketQueryValues);
  const params = queryValueArr.reduce<Record<string, any>>((acc, cur) => {
    const [key, value] = cur;
    if (key === 'tagIdList') {
      acc[key] = value;
    } else if (key === 'categoryIdList') {
      let lastCategoryId: string | undefined = undefined;
      const lastCategory = value?.at(-1) ?? undefined;
      if (lastCategory) {
        lastCategoryId =
          typeof lastCategory === 'string' ? lastCategory : lastCategory?.key;
      }

      acc[key] = lastCategoryId ? [lastCategoryId] : undefined;
    } else if (
      [
        'platformSaleType',
        'platformSupportEncrypt',
        'platformProhibitType',
        'platformDataComplete',
      ].includes(key)
    ) {
      acc[key] = value?.join(',');
    } else if (
      [
        'platformDistributionSpuName',
        'platformDistributionSpuNo',
        'isbn',
        'author',
      ].includes(key)
    ) {
      acc[key] = value;
    } else {
      acc[key] = isNaN(Number(value)) ? value : Number(value);
    }
    return acc;
  }, {});
  return params;
};
