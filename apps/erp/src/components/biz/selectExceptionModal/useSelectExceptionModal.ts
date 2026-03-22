import {
  omsOrderExceptionBatchUpdateOrder,
  omsOrderExceptionDelate,
  omsOrderExceptionSave,
  omsOrderExceptionSpecifiedList,
  type OmsOrderExceptionDTO,
} from '@slt/services';
import type {
  OptionKey,
  SelectExceptionModalProps,
} from './SelectExceptionModal.type';
import { useCallback, useMemo, useRef, useState } from 'react';
import { msgSuccess, msgWarn } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { ExceptionModalRef } from './SelectExceptionModal';

export const useSelectExceptionModal = (props: SelectExceptionModalProps) => {
  const {
    isRequired = true,
    showExceptionDes = false,
    confirmLoading,
    defaultSelectIds,
    modalTitle = '转异常',
    form,
    queryTagParams = {},
    selectType = 'radio',
    trigger,
    onOk,
    onCancel,
  } = props;
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const [selectedIds, setSelectedIds] = useState<OptionKey[]>([]);

  const [systemExceptions, setSystemExceptions] = useState<
    OmsOrderExceptionDTO[]
  >([]); // 系统异常
  const [customExceptions, setCustomExceptions] = useState<
    OmsOrderExceptionDTO[]
  >([]); // 自定义异常

  const { mutate: queryException, isMutating: queryLoading } = useMutation(
    (params?: { exceptionName?: string }) =>
      omsOrderExceptionSpecifiedList({
        ...params,
        getAll: true,
        ...queryTagParams,
      }),
  );
  const { mutate: saveException } = useMutation(omsOrderExceptionSave);
  const { mutate: updateException } = useMutation(
    omsOrderExceptionBatchUpdateOrder,
  );
  const { mutate: deleteCustomExceptionTag } = useMutation(
    omsOrderExceptionDelate,
  );

  const handleQuery = useCallback(
    async (params?: { exceptionName?: string }) => {
      const res = await queryException(params);
      if (res.success && res.data) {
        const { systemExceptionList = [], custonExceptionList = [] } = res.data;
        setSystemExceptions(systemExceptionList);
        setCustomExceptions(custonExceptionList);
      }
    },
    [queryException],
  );

  const handleSearch = useCallback(() => {
    void handleQuery({ exceptionName: searchValue });
  }, [searchValue, handleQuery]);

  const handleReset = useCallback(() => {
    setSearchValue('');
    void handleQuery();
  }, [handleQuery]);

  const handleDelCustomException = useCallback(
    async (item: OmsOrderExceptionDTO) => {
      const res = await deleteCustomExceptionTag({ id: item?.id });
      if (res.success) {
        msgSuccess('删除成功');
        handleSearch();
      }
    },
    [deleteCustomExceptionTag, handleSearch],
  );

  const handleEditCustomException = useCallback(
    async (exceptionName: string, id: string | number) => {
      const exceptionOrder =
        customExceptions.find((r) => r.id === id)?.exceptionOrder ?? 99;
      const res = await updateException([
        { id: String(id), exceptionName, exceptionOrder },
      ]);
      if (res.success) {
        handleSearch();
      }
    },
    [customExceptions, handleSearch, updateException],
  );

  const handleAddCustomException = useCallback(
    async (value: string) => {
      const res = await saveException({ exceptionName: value });
      if (res.success) {
        handleSearch();
      }
    },
    [saveException, handleSearch],
  );

  const handleCancelAdd = useCallback(() => {
    setShowAddInput(false);
  }, []);

  const handleShowModal = useCallback(() => {
    setOpen(true);
    void handleQuery();
    if (defaultSelectIds) {
      setSelectedIds(defaultSelectIds);
    }
  }, [defaultSelectIds, handleQuery]);

  const handleCancel = useCallback(() => {
    setOpen(false);
    setSearchValue('');
    setShowAddInput(false);
    setSelectedIds([]);
    onCancel?.();
  }, [onCancel]);

  const handleOk = useCallback(() => {
    if (isRequired && !selectedIds?.length) {
      msgWarn('请选择异常类型');
      return;
    }

    const exceptionMessage = form?.getFieldValue('exceptionMessage') || '';
    const exceptionList = selectedIds?.map((item) => {
      const result = [...systemExceptions, ...customExceptions].find(
        (item2) => item2.id === item + '',
      );
      return { label: result?.exceptionName || '', value: item };
    });

    onOk?.(
      {
        exceptionList,
        exceptionMessage,
      },
      handleCancel,
    );
  }, [
    isRequired,
    selectedIds,
    form,
    systemExceptions,
    customExceptions,
    onOk,
    handleCancel,
  ]);

  /**清空 */
  const handleClearSelected = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const handleSelected = useCallback(
    (value: OptionKey | OptionKey[]) => {
      const ids = selectType === 'radio' ? [value] : value;
      setSelectedIds(ids as OptionKey[]);
    },
    [selectType],
  );

  const selectedId = useMemo(() => {
    return selectType === 'radio' ? selectedIds?.[0] : selectedIds;
  }, [selectType, selectedIds]);

  const selectedNum = useMemo(
    () => selectedIds?.length || 0,
    [selectedIds?.length],
  );

  return {
    open,
    queryLoading,
    systemExceptions,
    customExceptions,
    searchValue,
    showAddInput,
    selectedId,
    selectedNum,
    showExceptionDes,
    confirmLoading,
    modalTitle,
    selectType,
    trigger,
    handleSelected,
    setShowAddInput,
    setSearchValue,
    handleSearch,
    handleReset,
    handleShowModal,
    handleCancel,
    handleAddCustomException,
    handleCancelAdd,
    handleOk,
    handleClearSelected,
    handleEditCustomException,
    handleDelCustomException,
  };
};
