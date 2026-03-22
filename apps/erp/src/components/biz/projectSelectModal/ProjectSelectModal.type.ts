import type { TabsProps, TreeDataNode } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { FinanceRecordCategoryTreeResponse } from '@slt/services';
import type { ReactElement } from 'react';
import type { FinanceProjectType } from '../addFinanceProjectModal/types';

export type ProjectSelectModalProps = {
  /** 触发Modal的元素 */
  trigger?: (
    onClick: () => void,
    selectData?: CommonRecord[],
    hasClose?: boolean,
  ) => ReactElement;
  /** 关闭弹窗需要执行的函数 */
  onCancel?: () => void;
  /** 选择完成 */
  onOk?: (
    selectValues: FinanceRecordCategoryTreeResponse[],
  ) => void | Promise<void>;
  tabItemTypes?: Array<FinanceProjectType>;
  /** 是否仅选择费用项目
   * @default false
   */
  isOnlySelectCostItem?: boolean;
  wrapperClassName?: string;
};
export type TabItemsType = TabsProps['items'];

export type ProjectSelectModalRef = {
  showModal: () => void;
};
