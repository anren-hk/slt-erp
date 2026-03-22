import type { CommonRecord } from '@slt/base-utils';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { BillTypeEnum } from '@slt/utils';
import type { TableColumnType, TableOptions } from '@slt/base-ui';
import type { YTRequest } from '@slt/net';
import type { Dispatch, SetStateAction } from 'react';
import type { SearchParams } from './type';

export type SelectionType = 'selected' | 'cancel' | 'selectedAll' | 'cancelAll';
export type DataSourceType = 'check' | 'click';

export interface TableOptions<T = CommonRecord> {
  request?: (params?: any) => YTRequest<any>;
  rowKey?: string;
  extraParams?: {
    page?: number;
    pageSize?: number;
    filterCompleteReturn?: boolean;
    [key: string]: any;
  };
  show?: boolean;
  rowSelectionType?: 'checkbox' | 'radio';
  columns?: TableColumnType<T>[];
  defaultCheckedKeys?: string[];
}

export interface UseSelectBillModalProps {
  billType: BillTypeEnum;
  mainTableOptions?: TableOptions<CommonRecord>;
  subTableOptions?: TableOptions<CommonRecord>;
  searchParams?: SearchParams[];
}

export interface UseSelectBillModalState {
  goodsDataSource: SaleBillDetailDTO[];
  filteredDataSource: SaleBillDetailDTO[];
  selectGoods: string[];
  selectedBillRowKeys: string[];
  selectedBillRows: CommonRecord[];
  selectedBillRow?: CommonRecord;
  allBillDatasource: CommonRecord[];
  isLoading: boolean;
}

export interface UseSelectBillModalActions {
  setSelectedBillRows: Dispatch<SetStateAction<CommonRecord[]>>;
  setSelectedBillRowKeys: Dispatch<SetStateAction<string[]>>;
  setSelectedBillRowsTrigger: (
    record: CommonRecord,
    type: 'selected' | 'cancel',
  ) => void;
  setSelectGoodsTrigger: (record: CommonRecord, type: SelectionType) => void;
  onRowClick: (billRecord: CommonRecord) => void;
  onReset: () => void;
  checkSelectedBillRows: (
    selectBillRows: CommonRecord[],
    cb: () => void,
  ) => void;
  setSelectGoods: (goods: string[]) => void;
}

export interface BeforeSearchDataParams extends CommonRecord {
  departmentId?: string[];
  billStatus?: number;
  createType?: number;
  billType?: BillTypeEnum;
}

export interface UseSelectBillModalResult
  extends UseSelectBillModalState,
    UseSelectBillModalActions {
  beforeSearchData: (params: BeforeSearchDataParams) => BeforeSearchDataParams;
  beforeListData: (
    dataSource: CommonRecord[],
    res: CommonRecord,
  ) => CommonRecord[];

  handleAfterClose: () => void;
  expandColumn: TableColumnType<CommonRecord>;
  tableRowClassName: (record: CommonRecord) => string;
  selectBillRows: CommonRecord[];
  defaultConfig: any;
  searchParams: any;
}
