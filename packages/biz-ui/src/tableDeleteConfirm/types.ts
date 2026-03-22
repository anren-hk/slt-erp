import type { AuthId, ModalFuncProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ReactNode } from 'react';
import type { BatchOperationConfirmParams } from '../batchOperationRes/types';
import type { OperationConfirmConfitionalProps } from '../operationConfirm/types';

export type TableDeleteConfirmProps<DataType extends CommonRecord> =
  OperationConfirmConfitionalProps<DataType> & {
    authId?: AuthId;
    /** 弹窗标题 */
    title?: string;
    /** 弹窗内容 */
    content?: ReactNode;
    /** 成功提示消息 */
    successMsg?: string;
    /** 弹窗类型 */
    type?: ModalFuncProps['type'];
    /** 刷新操作 */
    reload?: () => void | Promise<void>;
    getTableColumns?: BatchOperationConfirmParams<DataType>['getTableColumns'];
  };
