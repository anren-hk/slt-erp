import { useMutation } from '@slt/net-query';
import { useCallback, useState } from 'react';
import {
  basicBrandBatchDelete,
  basicBrandListTenantBrand,
  basicBrandSave,
  basicGoodsBatchUpdateBrand,
  type BasicBrandSaveQuery,
} from '@slt/services';
import { msgSuccess, msgWarn } from '@slt/base-ui';
import {
  ActionTypeEnum,
  type BrandInfoType,
  type SelectBrandModalProps,
} from './types';
import type { OptionKey } from '../operableOptionGroup/components/optionGroupLayout/OptionGroupLayout.types';

export const useSelectBrandModal = (props: SelectBrandModalProps) => {
  const {
    selectedValues,
    type = 'checkbox',
    disabled,
    tableRef,
    isRequired,
    selectedInfos,
    onOk,
  } = props;

  const [open, setOpen] = useState(false);
  const [infos, setInfos] = useState<BrandInfoType[]>([]);
  // 存储初始所有选项
  const [allInfos, setAllInfos] = useState<BrandInfoType[]>([]);
  const [selectedIds, setSelectedIds] = useState<(string | number)[]>([]);
  const [showAddInput, setShowAddInput] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [batchOperationType, setBatchOperationType] = useState<ActionTypeEnum>(
    ActionTypeEnum.设置,
  );

  const { mutate: mutateBrandList, isMutating: getLoading } = useMutation(
    basicBrandListTenantBrand,
  );
  const { mutate: mutateBasicBrandSave } = useMutation(basicBrandSave);
  const { mutate: mutateBasicBrandBatchDelete } = useMutation(
    basicBrandBatchDelete,
  );
  const {
    mutate: mutateBasicGoodsBatchUpdateBrand,
    isMutating: updateLoading,
  } = useMutation(basicGoodsBatchUpdateBrand);

  const getRequest = useCallback(
    async (searchTagName?: string, needSetAllInfos = false) => {
      const res = await mutateBrandList({
        brandName: searchTagName,
      });

      const { success, data } = res;

      if (success && data) {
        const newInfos = data?.list.map((info) => ({
          ...info,
          value: info.id,
          label: info.brandName,
        }));

        setInfos(newInfos);
        if (allInfos.length === 0 || needSetAllInfos) {
          setAllInfos(newInfos);
        }
      }
    },
    [mutateBrandList, allInfos.length],
  );

  const handleClearSelected = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
    setShowAddInput(false);
    setSearchValue('');
    setAllInfos([]);
  }, []);

  const openModal = useCallback(() => {
    if (disabled) {
      return;
    }

    setOpen(true);

    const newSelectedKeys =
      selectedInfos
        ?.map((info) => info.id || info.value)
        .filter((item) => item !== undefined) ?? [];
    setSelectedIds(newSelectedKeys);
    getRequest();
  }, [disabled, getRequest, selectedInfos]);

  const handleShowAddInput = useCallback(() => {
    setShowAddInput(true);
  }, []);

  const handleSearch = useCallback(
    (needSetAllInfos = false) => {
      getRequest(searchValue, needSetAllInfos);
    },
    [getRequest, searchValue],
  );

  const handleReset = useCallback(() => {
    setSearchValue('');
    getRequest('');
  }, [getRequest]);

  const handleDelete = useCallback(
    async (item: BrandInfoType) => {
      const res = await mutateBasicBrandBatchDelete({
        ids: item.id,
      });

      if (res.success) {
        handleSearch(true);
        setSelectedIds((prev) => prev.filter((id) => id !== item.id));
        if (!selectedValues || selectedValues.length === 0) {
          return;
        }

        const newSelectedValues = selectedValues.filter(
          (selectedValue) => selectedValue.value !== item.id,
        );
        onOk?.(newSelectedValues);
      }
    },
    [mutateBasicBrandBatchDelete, handleSearch, selectedValues, onOk],
  );

  const handleCancelAdd = useCallback(() => {
    setShowAddInput(false);
  }, []);

  const handleSave = useCallback(
    async (brandName: string, id?: string) => {
      const params: BasicBrandSaveQuery = {
        brandName,
      };
      if (id) {
        // 存在id，说明是编辑自定义标签
        params.id = id;
      }

      const res = await mutateBasicBrandSave(params);
      if (res.success && res.data) {
        handleSearch(true);
      }
    },
    [handleSearch, mutateBasicBrandSave],
  );

  const handleBatchOperation = useCallback(
    async (operation: ActionTypeEnum) => {
      if (isRequired && !selectedIds.length) {
        msgWarn('请选择品牌');
        return;
      }

      if (onOk) {
        const checkedInfos = allInfos.filter((info) =>
          selectedIds.includes(info.id),
        );
        onOk(checkedInfos, operation);
        closeModal();
        return;
      }

      const isSet = operation === ActionTypeEnum.设置;
      const operateType = isSet ? 1 : 2;
      const idList = tableRef?.current?.getSelectedRows().selectedRowKeys ?? [];
      if (idList.length === 0) {
        closeModal();
        return;
      }

      const params = {
        operateType,
        goodsIdList: idList,
        brandId: selectedIds[0],
      };
      const { success } = await mutateBasicGoodsBatchUpdateBrand(params);
      if (success) {
        msgSuccess(`批量${isSet ? '添加' : '移除'}品牌成功`);
        tableRef?.current?.reload();
        closeModal();
      }
    },
    [
      allInfos,
      tableRef,
      selectedIds,
      isRequired,
      onOk,
      closeModal,
      mutateBasicGoodsBatchUpdateBrand,
    ],
  );

  const setBatchOperationTypeTrigger = useCallback(
    (value: ActionTypeEnum) => {
      setBatchOperationType(value);
      handleSearch();
    },
    [handleSearch],
  );

  const handleOptionGroupChange = useCallback(
    (values: OptionKey | OptionKey[]) => {
      if (type === 'checkbox' && Array.isArray(values)) {
        setSelectedIds(values);
      } else {
        setSelectedIds([values as string]);
      }
    },
    [type],
  );

  return {
    type,
    open,
    selectedIds,
    showAddInput,
    searchValue,
    batchOperationType,
    infos,
    tableRef,
    updateLoading,
    getLoading,
    handleBatchOperation,
    handleDelete,
    handleSave,
    handleOptionGroupChange,
    setSearchValue,
    setSelectedIds,
    closeModal,
    openModal,
    handleSearch,
    handleShowAddInput,
    handleReset,
    handleCancelAdd,
    handleClearSelected,
    setBatchOperationTypeTrigger,
  };
};
