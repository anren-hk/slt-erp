import { type YTRequest } from '@slt/net';
import type { CommonRecord } from '@slt/base-utils';
import type {
  QuerySchemeListDTO,
  OmsQuerySchemeSaveUpdateParams,
  OmsQuerySchemeShowParams,
  OmsQuerySchemeSortParams,
  OmsQuerySchemeCopyParams,
} from './query.interface';
import type { BatchOperationResultVO } from '../common.types';

/**查询方案list-我的查询方案、自定义查询方案 */
export const omsQuerySchemeListSaleAll = (): YTRequest<
  QuerySchemeListDTO[]
> => {
  return {
    url: '/oms/query/scheme/list/sale/all',
  };
};

/**查询方案list-共享方案 */
export const omsQuerySchemeListShareAll = (): YTRequest<
  QuerySchemeListDTO[]
> => {
  return {
    url: '/oms/query/scheme/list/share/all',
  };
};

/**创建查询方案 */
export const omsQuerySchemeSaveUpdate = (
  data: OmsQuerySchemeSaveUpdateParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/query/scheme/save/update',
    data,
  };
};

/**复制查询方案 */
export const omsQuerySchemeCopy = (
  data: OmsQuerySchemeCopyParams,
): YTRequest<boolean> => {
  return {
    url: `/oms/query/scheme/copy/${data.id}/${data.coverFlag}`,
  };
};

/**删除查询方案 */
export const omsQuerySchemeDelete = (id: string): YTRequest<boolean> => {
  return {
    url: `/oms/query/scheme/delete/${id}`,
  };
};

/**共享查询方案 */
export const omsQuerySchemeShare = (
  data: OmsQuerySchemeCopyParams,
): YTRequest<boolean> => {
  return {
    url: `/oms/query/scheme/share/${data.id}/${data.coverFlag}`,
  };
};

/**取消共享查询方案 */
export const omsQuerySchemeShareCancel = (id: string): YTRequest<boolean> => {
  return {
    url: `/oms/query/scheme/share/cancel/${id}`,
  };
};

/**查询方案排序 */
export const omsQuerySchemeSort = (
  data: OmsQuerySchemeSortParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/query/scheme/sort',
    data,
  };
};

/**查询方案显示\隐藏 */
export const omsQuerySchemeShow = (
  data: OmsQuerySchemeShowParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/query/scheme/show',
    data,
  };
};

/**刷新查询方案的数量 */
export const omsSaleOrderSingleCount = (
  data: CommonRecord,
): YTRequest<number> => {
  return {
    url: '/oms/sale/order/single/count',
    data,
  };
};
