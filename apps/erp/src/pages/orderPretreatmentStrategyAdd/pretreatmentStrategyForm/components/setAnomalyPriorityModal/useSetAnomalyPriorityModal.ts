import { useCallback, useRef, useState } from 'react';
import { useRequest } from 'ahooks';
import { msgSuccess, type EditableTableRef } from '@slt/base-ui';
import { net } from '@slt/net';
import {
  omsOrderExceptionBatchUpdateOrder,
  omsOrderExceptionSpecifiedList,
  type BatchUpdateOrderExceptionParams,
  type OmsOrderExceptionDTO,
} from '@slt/services';

export const useSetAnomalyPriorityModal = () => {
  const [dataSource, setDataSource] = useState<OmsOrderExceptionDTO[]>([]);
  const editableTableRef = useRef<EditableTableRef>(null);

  const { loading: initLoading, runAsync: initRunAsync } = useRequest(
    () => net.fetch(omsOrderExceptionSpecifiedList()),
    { manual: true },
  );

  const { loading: saveLoading, runAsync: saveRunAsync } = useRequest(
    (params: BatchUpdateOrderExceptionParams) =>
      net.fetch(omsOrderExceptionBatchUpdateOrder(params)),
    { manual: true },
  );

  const handleShowModal = useCallback(async () => {
    const res = await initRunAsync();
    if (res.success && res.data) {
      const { custonExceptionList = [] } = res.data;
      setDataSource(custonExceptionList);
    }
  }, [initRunAsync]);

  const handleDataChange = useCallback((list: OmsOrderExceptionDTO[]) => {
    setDataSource(list);
  }, []);

  const handleCancel = useCallback(() => {
    setDataSource([]);
  }, []);

  const handleOk = useCallback(
    async (cb?: () => void) => {
      const valid = await editableTableRef.current?.validateFields();
      if (!valid) {
        return;
      }

      const requestList = dataSource.map(({ id, exceptionOrder }) => ({
        id,
        exceptionOrder,
      }));
      const res = await saveRunAsync(requestList);
      if (res.success) {
        msgSuccess('修改成功');
        cb?.();
      }
    },
    [dataSource, saveRunAsync],
  );

  return {
    dataSource,
    initLoading,
    saveLoading,
    editableTableRef,
    handleShowModal,
    handleDataChange,
    handleCancel,
    handleOk,
  };
};
