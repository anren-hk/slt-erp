import React, { useCallback, useRef } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import type { FinanceSettleTypeConfigPageQueryDTO } from '@slt/services';
import {
  financeSettleTypeConfigBatchDelete,
  financeSettleTypeConfigBatchDisable,
  financeSettleTypeConfigBatchEnable,
  financeSettleTypeConfigDelete,
} from '@slt/services';
import { Modal, msgError, msgSuccess } from '@slt/base-ui';

export const useFinanceSettleScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: mutateBatchEnable } = useMutation(
    financeSettleTypeConfigBatchEnable,
  );
  const { mutate: mutateBatchDisable } = useMutation(
    financeSettleTypeConfigBatchDisable,
  );
  const { mutate: mutateBatchDelete } = useMutation(
    financeSettleTypeConfigBatchDelete,
  );

  /** 单条数据删除 */
  const handleSingleDelete = useCallback(
    async (record: FinanceSettleTypeConfigPageQueryDTO) => {
      Modal.confirm({
        title: '提示',
        content: '是否确认删除所选数据',
        onOk: async () => {
          return financeSettleTypeConfigDelete({
            id: `${record?.id ?? 0}`,
          }).then((res) => {
            const { success, data, message } = res;
            if (success && data) {
              msgSuccess('删除成功');
              tableRef.current?.reload();
            } else if (message && message !== 'success') {
              msgError(message);
            }
          });
        },
      });
    },
    [],
  );

  const reload = useCallback(async () => {
    await tableRef.current?.reload();
  }, []);

  return {
    tableRef,
    reload,
    mutateBatchEnable,
    mutateBatchDisable,
    mutateBatchDelete,
    handleSingleDelete,
  };
};
