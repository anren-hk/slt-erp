import type { AuthId, TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import type { RefObject } from 'react';

export type StrategyListGetColumnsParams = {
  reload: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onEnableChange: (id: string, enabled: boolean) => Promise<void>;
  isOperate?: boolean;
};

export type StrategyListProps = {
  /** 新增策略路由 */
  addStrategyRoute: string;
  /** 编辑策略路由 */
  editStrategyRoute: string;
  /** 策略类型 */
  strategyType: number;
  /** 列表ref */
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  /** 不展示批量操作
   * @default false
   */
  hideBatchAction?: boolean;
  /** table id */
  tableId: string;
  /** search columns */
  searchColumns: QueryFormListItem[];
  /** 表单默认值 */
  formInitialValues?: CommonRecord;
  /** 新增策略按钮authId */
  addAuthId?: AuthId;
  /** table columns */
  getColumns: (
    params: StrategyListGetColumnsParams,
  ) => TableColumnType<CommonRecord>[];
  /**
   * 是否可操作，免密登录的账户不可操作
   */
  isOperate?: boolean;
  /**智能分仓策略在系统配置-订单设置中是否开启按库存智能分仓 */
  inventoryIntelligenceWarehouseEnable?: boolean;
};

export type EditExtraParams = {
  /**智能分仓策略在系统配置-订单设置中是否开启按库存智能分仓 */
  intelligenceWarehouseType: number;
};
