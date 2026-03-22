import type { QuerySchemeListDTO } from '@slt/services';
import type { QuerySchemeModule } from './constants';
import type { CommonRecord } from '@slt/base-utils';
import type { NewFormInstance } from '@slt/base-ui';
import type { RefObject } from 'react';
import type { BizTableRef } from '../table/types';
import type { QueryFormListItem } from '../queryForm/QueryForm.types';

export type QuerySchemeProps<FromParams, DTO extends CommonRecord> = {
  type?: QuerySchemeModule;
  form?: NewFormInstance<FromParams>;
  tableRef?: RefObject<BizTableRef<DTO>>;
  /**查询表单配置项 */
  searchColumns?: QueryFormListItem[];
  /**表单初始值 */
  initialValues?: CommonRecord;
};

export type QuerySchemeTabsProps = {
  /**查询方案list */
  tabList: QuerySchemeListDTO[];
  activeKey: string | null;
  dropdownActiveKey: string | null;
  /**当前选中的查询方案下数据条数 */
  currentCount?: {
    [id: string]: number;
  };
  onTabChange: (activeKey: string, item: QuerySchemeListDTO) => void;
  onDropdownChange?: (selectedKey: string, item: QuerySchemeListDTO) => void;
};

export type CreateSchemeRef = {
  onclose: () => void;
};

export type CreateSchemeFormValues = {
  /**查询方案名称 */
  schemeName: string;
};

export type DraggableListNodeProps = {
  item: QuerySchemeListDTO;
  /**我的查询方案显示/隐藏 */
  onShowQueryScheme: (id: string, showFlag: number) => void;
  /**共享查询方案 */
  onShareQueryScheme: (item: QuerySchemeListDTO) => void;
  /**删除查询方案 */
  onDelQueryScheme: (id: string) => void;
};
