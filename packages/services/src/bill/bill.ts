import type { YTRequest } from '@slt/net';
import type { CommonRecord } from '@slt/base-utils';
import type {
  BillBillGoodsImportTaskCreateParams,
  BillBillGoodsImportTaskResultDTO,
  BillBillGoodsImportTaskResultParams,
  BillBillNoRepeatedParams,
} from './bill.interface';
import type { CheckResultParams } from './purchase.interface';

/** 获取单据状态下拉框(带云仓的状态) */
export const billBillStatues = (): YTRequest<CommonRecord[]> => {
  return {
    url: '/stock/bill/statues',
  };
};

/** 获取单据类型下拉 */
export const billBillTypes = (): YTRequest<CommonRecord[]> => {
  return {
    url: '/stock/bill/types',
  };
};

/** 校验单据编号是否重复 */
export const billBillNoRepeated = (
  data: BillBillNoRepeatedParams,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/new/bill/no/repeated',
    data,
  };
};

/**导入商品 */
export const billBillGoodsImportTaskCreate = (
  data: BillBillGoodsImportTaskCreateParams,
): YTRequest<string> => {
  return {
    url: '/stock/bill/goods/import/task/create',
    data,
  };
};

/**导入商品结果查询 */
export const billBillGoodsImportTaskResult = (
  data: BillBillGoodsImportTaskResultParams,
): YTRequest<BillBillGoodsImportTaskResultDTO> => {
  return {
    url: '/stock/bill/goods/import/task/result',
    data,
  };
};
