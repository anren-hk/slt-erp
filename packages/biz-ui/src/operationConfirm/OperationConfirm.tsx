import { ConfirmButton, msgError, msgInfo, msgSuccess } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type { BatchOperationResultVO } from '@slt/services';
import { isNil } from 'lodash-es';
import { useCallback } from 'react';
import { batchOperationConfirm } from '../batchOperationRes/batchOperationConfirm';
import {
  defaultErrorMsg,
  defaultSuccessMsg,
  defaultContinueLabel,
} from './constants';
import type { OperationConfirmProps } from './types';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';

/**
 * @description 操作确认 + 结果展示
 * @author anye
 * @date 2024-11-02
 */
export const OperationConfirm = <
  DataType extends BatchOperationResultVO = BatchOperationResultVO,
>(
  props: OperationConfirmProps<DataType>,
) => {
  const {
    children,
    modalProps,
    batchResult,
    tableId,
    copyKey,
    singleMsgField,
    successMsg = defaultSuccessMsg,
    errorMsg = defaultErrorMsg,
    tableRef,
    reload,
    getTableColumns,
    onConfirm,
    isAsync = false,
    continueName = defaultContinueLabel,
  } = props;
  const { onOk, ...restModalProps } = modalProps;

  const onClickOk = useCallback(
    async (cb?: () => void) => {
      const selectedRowKeys =
        tableRef?.current?.getSelectedRows().selectedRowKeys;
      const selectedRows = tableRef?.current?.getSelectedRows().selectedRows;
      const response = await onConfirm(
        selectedRowKeys ?? [],
        selectedRows ?? [],
      );

      const { message: msg, data, success } = response;
      if (!success) {
        msg && msgError(msg);
        return;
      }
      if (batchResult) {
        const { failList, allSuccess, tipsMsg, success } =
          (data as BatchOperationResultVO | undefined) ?? {};
        if (!failList?.length) {
          if (!allSuccess && tipsMsg) {
            msgError(tipsMsg);
            return;
          }

          // 若当前为异步接口的批量删除，则通过allSuccess判断走特殊提示
          if (isAsync && allSuccess) {
            msgSuccess(ASYNC_API_SUCCESS_TIPS);
            reload?.();
            return;
          }

          msgSuccess(successMsg);
          reload?.();
        } else {
          // 存在失败数据，同时存在成功数据，也需要刷新table
          if (success && success > 0) {
            reload?.();
          }

          batchOperationConfirm({
            response: response as NetQueryDataType<BatchOperationResultVO>,
            tableId,
            getTableColumns,
            continueName,
            continueCallback: async (continueFlag) => {
              if (continueFlag) {
                const res = await onConfirm(
                  selectedRowKeys ?? [],
                  selectedRows ?? [],
                  selectedRowKeys ?? [],
                  {
                    continueFlag: true,
                  },
                );
                if (!res?.data?.failList?.length) {
                  msgSuccess(successMsg);
                  reload?.();
                }
                return;
              }
            },
            copyKey,
          });
        }
      } else {
        if (data) {
          if (typeof data === 'object' && data.failList?.length) {
            // 存在失败数据
            if (singleMsgField) {
              const msg = data.failList[0][singleMsgField];

              msgError(msg);
              return;
            }
          }

          msgSuccess(successMsg);
          reload?.();
        } else {
          msgError(errorMsg);
        }
      }

      onOk?.(cb);
    },
    [
      batchResult,
      copyKey,
      errorMsg,
      getTableColumns,
      isAsync,
      onConfirm,
      onOk,
      reload,
      singleMsgField,
      successMsg,
      tableId,
      tableRef,
    ],
  );

  const withOnClick = useCallback(
    (onClick: () => void) => {
      const selectedRowKeys =
        tableRef?.current?.getSelectedRows().selectedRowKeys;
      if (!isNil(tableRef?.current)) {
        if (batchResult && !selectedRowKeys?.length) {
          msgInfo('请先勾选数据');
          return;
        }
      }

      onClick();
    },
    [batchResult, tableRef],
  );

  return (
    <ConfirmButton modalProps={{ ...restModalProps, onOk: onClickOk }}>
      {(onClick) => {
        return children(() => {
          withOnClick(onClick);
        });
      }}
    </ConfirmButton>
  );
};
