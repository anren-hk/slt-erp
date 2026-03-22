import { cloneDeep } from 'lodash-es';
import type { RequestPurchaseHeaderStatisticsFormData } from './types';
import type { RequestPurchaseCollectStatisticsQueryData } from '@slt/services';

export const handleFormatSearchData = (
  searchData: RequestPurchaseHeaderStatisticsFormData,
) => {
  const {
    skuIds,
    warehouseId,
    supplierId,
    // 不需要查询条件
    inquiryTimeRange,
    ...restSearchData
  } = cloneDeep(searchData);
  const data: RequestPurchaseCollectStatisticsQueryData = {
    ...restSearchData,
  };
  if (skuIds && skuIds.length > 0) {
    data.skuIds = skuIds.map((item) => {
      return item.value;
    });
  }
  if (warehouseId?.value) {
    data.warehouseId = warehouseId?.value;
  }
  if (supplierId?.value) {
    data.supplierId = supplierId?.value;
  }
  return data;
};
