import { useMutation } from '@slt/net-query';
import { useCallback, useState } from 'react';
import {
  basicTagBatchDelete,
  basicTagListTenantTag,
  basicTagSave,
  type BasicTagSaveParams,
} from '@slt/services';
import {
  SelectTagModalUseCase,
  type BaseTagDTO,
  type SelectTagModalProps,
} from './types';
import { getMerchantBatchTagRequest } from './utils';
import { isNil } from 'lodash-es';
import { msgInfo, msgSuccess, msgWarn } from '@slt/base-ui';
import type { OptionKey } from '../operableOptionGroup/components/optionGroupLayout/OptionGroupLayout.types';
import { defaultEmptySelectMessage } from '@slt/utils';

type BatchOperationType = 'set' | 'clear';

export const useSelectTagModal = (props: SelectTagModalProps) => {
  const {
    type = 'checkbox',
    disabled,
    tableRef,
    tagType,
    useCase,
    isRequired,
    selectedTags,
    onOk,
  } = props;

  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<BaseTagDTO[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<BaseTagDTO[]>([]);
  const [showAddInput, setShowAddInput] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [batchOperationType, setBatchOperationType] =
    useState<BatchOperationType>('set');

  const { setTag: setTagApi, clearTag: clearTagApi } =
    getMerchantBatchTagRequest(useCase);

  const { mutate: setTagMutation, isMutating: setTagLoading } =
    useMutation(setTagApi);
  const { mutate: clearTagMutation, isMutating: clearTagLoading } =
    useMutation(clearTagApi);
  const { isMutating: initLoading, mutate: queryTag } = useMutation(
    basicTagListTenantTag,
  );
  const { mutate: saveTag } = useMutation(basicTagSave);
  const { mutate: deleteTag } = useMutation(basicTagBatchDelete);

  const getTagRequest = useCallback(
    async (searchTagName?: string) => {
      const res = await queryTag({
        tagType,
        tagName: searchTagName,
        enable: true,
      });

      const { success, data } = res;
      if (success && data?.list) {
        const newTags = data.list.map((r) => ({
          ...r,
          value: r.id,
          label: r.tagName,
        }));
        setTags(newTags);

        /** 保存所有标签,解决搜索后之前勾选的数据丢失 */
        setAllTags((prevAllTags) => {
          const updatedAllTags = [...prevAllTags];
          newTags.forEach((newTag) => {
            const index = updatedAllTags.findIndex((t) => t.id === newTag.id);
            if (index >= 0) {
              updatedAllTags[index] = newTag;
            } else {
              updatedAllTags.push(newTag);
            }
          });
          return updatedAllTags;
        });
      }
    },
    [tagType, queryTag],
  );

  const handleClearSelected = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
    setShowAddInput(false);
    setSearchValue('');
  }, []);

  const openModal = useCallback(() => {
    if (disabled) {
      return;
    }

    const selectedKeys = tableRef?.current?.getSelectedRows().selectedRowKeys;
    if (!isNil(selectedKeys) && !selectedKeys.length) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }

    setOpen(true);

    const newSelectedKeys = selectedTags?.map((r) => r.id || r.value) ?? [];
    setSelectedIds(newSelectedKeys);
    getTagRequest();
  }, [disabled, getTagRequest, selectedTags, tableRef]);

  const handleShowAddInput = useCallback(() => {
    setShowAddInput(true);
  }, []);

  const handleSearch = useCallback(() => {
    getTagRequest(searchValue);
  }, [getTagRequest, searchValue]);

  const handleReset = useCallback(() => {
    setSearchValue('');
    getTagRequest('');
  }, [getTagRequest]);

  const handleDeleteTag = useCallback(
    async (item: BaseTagDTO) => {
      const res = await deleteTag({
        ids: item.id,
      });

      if (res.success) {
        handleSearch();
        setSelectedIds((prev) => prev.filter((id) => id !== item.id));
      }
    },
    [deleteTag, handleSearch],
  );

  const handleCancelAdd = useCallback(() => {
    setShowAddInput(false);
  }, []);

  const handleSaveCustomTag = useCallback(
    async (tagName: string, id?: string | number) => {
      const params: BasicTagSaveParams = { tagType, tagName };
      if (id) {
        // 存在id，说明是编辑自定义标签
        params.id = id;
      }

      const res = await saveTag(params);
      if (res.success && res.data) {
        handleSearch();
      }
    },
    [handleSearch, saveTag, tagType],
  );

  const batchTagOperation = useCallback(
    async (operation: 'set' | 'clear') => {
      if (isRequired && !selectedIds.length) {
        msgWarn('请选择标签');
        return;
      }

      if (onOk) {
        const checkedTags = allTags.filter((r) => selectedIds.includes(r.id));
        onOk(checkedTags, operation);
        closeModal();
        return;
      }

      const isSet = operation === 'set';
      const idList = tableRef?.current?.getSelectedRows().selectedRowKeys ?? [];
      const params = {
        idList,
        tagIdList: selectedIds,
        ...(useCase === SelectTagModalUseCase['租户']
          ? { tagType, optType: isSet ? 1 : 2 }
          : {}),
      };
      const request = isSet ? setTagMutation : clearTagMutation;
      const { success } = await request(params);
      if (success) {
        msgSuccess(`批量${isSet ? '添加' : '移除'}标签成功`);
        tableRef?.current?.reload();
        closeModal();
      }
    },
    [
      tableRef,
      allTags,
      selectedIds,
      useCase,
      tagType,
      isRequired,
      onOk,
      setTagMutation,
      clearTagMutation,
      closeModal,
    ],
  );

  const setBatchOperationTypeTrigger = useCallback(
    async (value: 'set' | 'clear') => {
      await setBatchOperationType(value);
      handleSearch();
    },
    [handleSearch],
  );

  const handleOptionGroupChange = useCallback(
    (value: OptionKey | OptionKey[]) => {
      if (type === 'checkbox') {
        const newSelectedIds = (value as OptionKey[]).map((r) => String(r));
        setSelectedIds((prevSelectedIds) => {
          //当前显示的标签中选中的id
          const currentlyVisibleSelectedIds = tags
            .filter((tag) => newSelectedIds.includes(tag.id))
            .map((tag) => tag.id);

          //当前未显示但之前选中的id
          const previouslySelectedNotInCurrentView = prevSelectedIds.filter(
            (id) => !tags.some((tag) => tag.id === id),
          );

          const finalSelectedIds = [
            ...currentlyVisibleSelectedIds,
            ...previouslySelectedNotInCurrentView,
          ];

          return finalSelectedIds;
        });
      } else {
        setSelectedIds([String(value)]);
      }
    },
    [tags, type],
  );

  return {
    type,
    open,
    tags,
    selectedIds,
    showAddInput,
    searchValue,
    setTagLoading,
    clearTagLoading,
    initLoading,
    batchOperationType,
    batchTagOperation,
    setSearchValue,
    setSelectedIds,
    closeModal,
    openModal,
    handleSearch,
    handleShowAddInput,
    handleReset,
    handleDeleteTag,
    handleCancelAdd,
    handleSaveCustomTag,
    handleClearSelected,
    setBatchOperationTypeTrigger,
    handleOptionGroupChange,
  };
};
