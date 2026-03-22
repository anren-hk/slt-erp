import { useAccountTypeOptions } from '@/hooks/data/useAccountTypeOptions';
import { Modal, msgError, msgSuccess } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import type { FinanceSettleAccountDTO } from '@slt/services';
import {
  financeSettleAccountBatchDelete,
  financeSettleAccountBatchDisable,
  financeSettleAccountBatchEnable,
  financeSettleAccountDelete,
} from '@slt/services';
import { useCallback, useRef } from 'react';

export const useFinanceAccountMgmtScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { data: accountTypeOptions } = useAccountTypeOptions();

  const { mutate: mutateBatchEnable } = useMutation(
    financeSettleAccountBatchEnable,
  );
  const { mutate: mutateBatchDisable } = useMutation(
    financeSettleAccountBatchDisable,
  );
  const { mutate: mutateBatchDelete } = useMutation(
    financeSettleAccountBatchDelete,
  );

  const reload = useCallback(async () => {
    await tableRef.current?.reload();
  }, []);

  /** 单条数据删除 */
  const handleSingleDelete = useCallback(
    async (record: FinanceSettleAccountDTO) => {
      Modal.confirm({
        title: '提示',
        content: '是否确认删除所选数据',
        onOk: async () => {
          return financeSettleAccountDelete({ id: `${record?.id ?? 0}` }).then(
            (res) => {
              const { success, data, message } = res;
              if (success && data) {
                msgSuccess('删除成功');
                tableRef.current?.reload();
              } else if (message && message !== 'success') {
                msgError(message);
              }
            },
          );
        },
      });
    },
    [],
  );

  return {
    tableRef,
    accountTypeOptions,
    mutateBatchEnable,
    mutateBatchDisable,
    mutateBatchDelete,
    handleSingleDelete,
    reload,
  };
};
