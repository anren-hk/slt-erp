import type { TableColumnType } from '@slt/base-ui';
import type { BatchOperationFailListVO } from '@slt/services';

/** 统一数据文案 */
export const defaultDataName = '失败数据';

/** 默认动作文案 */
export const defaultOptName = '批量操作';

/***默认继续按钮文案 */
export const defaultContinueName = '继续';

export const defaultTableColumns: Array<
  TableColumnType<BatchOperationFailListVO>
> = [
  { title: '失败数据', key: 'no', dataIndex: 'no', width: 100 },
  { title: '失败原因', key: 'errorMsg', dataIndex: 'errorMsg' },
];
