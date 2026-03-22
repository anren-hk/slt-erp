import type { RefObject } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';

export type OrderStrategyCommonProps = {
  /** 列表ref */
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  /**订单设置-开启按库存智能分仓 */
  inventoryIntelligenceWarehouseEnable?: boolean;
};
