import type { YTRequest } from '@slt/net';
import type {
  OmsOrderStrategyCreateUpdateParams,
  OmsOrderStrategySelectOptionsDTO,
  OmsOrderStrategySelectOptionsParams,
  OmsOrderStrategySelectPageListParams,
  OmsOrderStrategyUpdateSwitchParams,
  OrderStrategyDTO,
  OrderStrategyDetailDTO,
  OrderStrategyEnumDataDTO,
} from './strategy.interface';

/** 查询订单策略枚举参数 */
export const omsOrderStrategyEnumParameter =
  (): YTRequest<OrderStrategyEnumDataDTO> => {
    return {
      url: '/oms/order/strategy/enum/parameter',
      data: {},
    };
  };

/** 订单策略列表 */
export const omsOrderStrategySelectPageList = (
  params?: OmsOrderStrategySelectPageListParams,
): YTRequest<OrderStrategyDTO[]> => {
  return {
    url: '/oms/order/strategy/select/page/list',
    data: params,
  };
};

/** 创建/编辑订单策略 */
export const omsOrderStrategyCreateUpdate = (
  params?: OmsOrderStrategyCreateUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/order/strategy/create/update',
    data: params,
  };
};

/** 批量启用/禁用 */
export const omsOrderStrategyBatchEnable = (
  params?: OmsOrderStrategyUpdateSwitchParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/order/strategy/batch/enable',
    data: params,
  };
};

/** 删除订单策略 */
export const omsOrderStrategyDeleteById = (params?: {
  strategyType: number;
  ids: string[];
}): YTRequest<boolean> => {
  return {
    url: '/oms/order/strategy/delete/by/id',
    data: params,
  };
};

/** 订单策略详情 */
export const omsOrderStrategySelectById = (params: {
  id: string;
  strategyType: number;
}): YTRequest<OrderStrategyDetailDTO> => {
  return {
    url: '/oms/order/strategy/select/by/id',
    data: params,
  };
};

/** 订单策略列表-修改赠品倍增 */
export const omsOrderStrategyUpdateGiftMultiply = (
  params: OmsOrderStrategyUpdateSwitchParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/order/strategy/update/gift/multiply',
    data: params,
  };
};

/** 订单策略列表-修改叠加计算 */
export const omsOrderStrategyUpdateTackingCalculate = (
  params: OmsOrderStrategyUpdateSwitchParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/order/strategy/update/tacking/calculate',
    data: params,
  };
};

/** 订单策略列表-回显合并规则 */
export const omsOrderStrategySelectMergeByTenant =
  (): YTRequest<OrderStrategyDetailDTO> => {
    return {
      url: '/oms/order/strategy/select/merge/by/tenant',
      data: {},
    };
  };

/** 订单策略下拉框枚举 */
export const omsOrderStrategySelectOptions = (
  data?: OmsOrderStrategySelectOptionsParams,
): YTRequest<OmsOrderStrategySelectOptionsDTO[]> => {
  return {
    url: '/oms/order/strategy/select/options',
    data,
  };
};
