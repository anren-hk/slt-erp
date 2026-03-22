import type { StrOption } from '@slt/base-ui';
import type {
  CategoryReportRecord,
  DimensionReportDataSourceItemVO,
} from '@slt/services';
import type dayjs from 'dayjs';

export type CategoryReportAddLevelRecord = CategoryReportRecord & {
  level: number;
  children?: CategoryReportAddLevelRecord[];
};

export type DimensionReportAddLevelRecord = DimensionReportDataSourceItemVO & {
  level: number;
  children?: DimensionReportAddLevelRecord[];
};

export type ProfitTableData = (
  | CategoryReportAddLevelRecord
  | DimensionReportAddLevelRecord
)[];

export type LevelData = {
  [key: number]: string[];
};

export enum DimensionTypeEnum {
  '店铺维度' = 1,
  '客户维度' = 2,
}

export enum QueryCycleEnum {
  '月' = 1,
  '日' = 2,
}

export type FinanceRecordReportDimensionFormValues = {
  /**
   * 查询维度
   * 1-店铺维度 2-客户维度
   */
  dimension?: number;
  /**
   * 查询维度项(客户/店铺)ID列表
   */
  dimensionItemIdList?: StrOption[];
  dimensionItemIdListByShop?: StrOption[];
  dimensionItemIdListByClient?: StrOption[];
  /**
   * 查询月份
   */
  queryMonth: string;
  /** 查询周期 1-月 2-日 */
  queryCycle: QueryCycleEnum;
  /**
   * 是否过滤发生额为0的项目
   * 1:显示全部，2:发生额不为0
   */
  filterZero?: number;
};

export type DimensionSearchDataType = {
  shopIdList?: string[];
  merchantBaseInfoIdList?: string[];
  billTypeList?: string[];
  businessTypeList?: string[];
};

export type DetailTabSearchParams = {
  categoryNos?: Partial<StrOption>[];
  projectCategoryNos: string[];
  billDateRange?: dayjs.Dayjs[];
  startTime?: string;
  endTime?: string;
} & DimensionSearchDataType;
