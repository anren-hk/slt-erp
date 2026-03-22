import { Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationConfirm } from '../operationConfirm/OperationConfirm';
import {
  defaultDeleteDescription,
  defaultDeleteTitle,
  defaultSuccessMsg,
} from './constants';
import type { TableDeleteConfirmProps } from './types';

/**
 * @description 列表删除二次确认
 * @author an ye
 * @date 2024-11-05
 */
export const TableDeleteConfirm = <DataType extends CommonRecord>(
  props: TableDeleteConfirmProps<DataType>,
) => {
  const {
    title = defaultDeleteTitle,
    content = defaultDeleteDescription,
    successMsg = defaultSuccessMsg,
    singleMsgField,
    batchResult,
    tableId,
    type = 'info',
    getTableColumns,
    reload,
    onConfirm,
    authId,
  } = props;

  return (
    <OperationConfirm
      {...(batchResult
        ? { batchResult, tableId, getTableColumns, onConfirm }
        : { batchResult, singleMsgField, onConfirm })}
      successMsg={successMsg}
      modalProps={{
        title,
        content,
        type,
      }}
      reload={reload}
    >
      {(onClick) => {
        return (
          <Typography.Link authId={authId} onClick={onClick}>
            删除
          </Typography.Link>
        );
      }}
    </OperationConfirm>
  );
};
