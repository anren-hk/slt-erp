import type { RowSelectionType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ReactElement } from 'react';
import type { BizTableProps } from '@slt/biz-ui';

export type AddPlatformInfoSkuModalProps = {
  /** 弹窗标题 */
  title: string;
  tableId: string;
  selectionType: RowSelectionType;
  toolbar?: BizTableProps<CommonRecord, CommonRecord>['toolbar'];
  disabledItems?: string[];
  trigger: (onClick: () => void) => ReactElement;
  /** 处理回显数据 */
  echoData?: () => Promise<Array<CommonRecord>> | Array<CommonRecord>;
  onCancel?: () => void;
  /** 选择完成 */
  onOk: (newVal: Array<CommonRecord>) => void | Promise<void>;
};
