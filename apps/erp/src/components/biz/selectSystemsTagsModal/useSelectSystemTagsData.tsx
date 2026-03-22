import { useCallback, useState } from 'react';
import {
  type OmsOrderTagDTO,
  type OmsOrderTagListDTO,
  type SystemTagCommonQuery,
  type BasicTagSaveParams,
  basicTagBatchDelete,
  basicTagSave,
} from '@slt/services';
import { msgWarn } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { SelectSystemTagsModalProps } from './types';

export const useSelectSystemTagsData = (props: SelectSystemTagsModalProps) => {
  const {
    scene = 'select',
    okBtnText,
    tagType,
    confirmLoading,
    defaultIds = [],
    isRequired = true,
    queryTagParams = {},
    onBeforeDelete,
    trigger,
    onRemove,
    onOk,
    getRequest,
  } = props;

  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const [selectedSystemIds, setSelectedSystemIds] = useState<string[]>([]);
  const [selectedCustomIds, setSelectedCustomIds] = useState<string[]>([]);

  const [systemTags, setSystemTags] = useState<OmsOrderTagDTO[]>([]); // 系统标签
  const [customTags, setCustomTags] = useState<OmsOrderTagDTO[]>([]); // 自定义标签

  const { isMutating: queryLoading, mutate: queryRunAsync } = useMutation(
    (params?: SystemTagCommonQuery) =>
      getRequest({ ...params, ...queryTagParams }),
  );
  const { mutate: saveRunAsync } = useMutation(basicTagSave);
  const { mutate: deleteTagAsync } = useMutation(basicTagBatchDelete);

  const getOkBtnText = () => {
    if (okBtnText) {
      return okBtnText;
    }
    if (scene === 'select') {
      return '确认';
    }
    return '添加选中标签';
  };

  const handleQuery = useCallback(
    async (params?: SystemTagCommonQuery) => {
      const res = await queryRunAsync(params);
      if (res.success && res.data) {
        const { systemTags = [], customTags = [] } = res.data;
        setSystemTags(systemTags);
        setCustomTags(customTags);
      }
      return res?.data;
    },
    [queryRunAsync],
  );

  const handleSearch = useCallback(
    (searchName?: string) => {
      void handleQuery({ tagName: searchName ?? searchValue });
    },
    [searchValue, handleQuery],
  );

  const handleReset = useCallback(() => {
    setSearchValue('');
    handleSearch('');
  }, [handleSearch]);

  const handleSetDefaultIds = useCallback(
    (data: OmsOrderTagListDTO) => {
      if (defaultIds) {
        const { systemTags = [], customTags = [] } = data;
        const systemTagIds = systemTags.map((r) => r.id);
        const customTagIds = customTags.map((r) => r.id);
        const defaultSystemIds = defaultIds.filter((r) =>
          systemTagIds.includes(r),
        );
        const defaultCustomIds = defaultIds.filter((r) =>
          customTagIds.includes(r),
        );

        setSelectedSystemIds(defaultSystemIds);
        setSelectedCustomIds(defaultCustomIds);
      }
    },
    [defaultIds],
  );

  const handleShowModal = useCallback(async () => {
    setOpen(true);
    const data = await handleQuery({ tagName: searchValue });
    if (data && defaultIds) {
      handleSetDefaultIds(data);
    }
  }, [defaultIds, searchValue, handleQuery, handleSetDefaultIds]);

  const handleCancelAdd = useCallback(() => {
    setShowAddInput(false);
  }, []);

  const handleCancel = useCallback(() => {
    setOpen(false);
    setSearchValue('');
    setShowAddInput(false);
    setSystemTags([]);
    setCustomTags([]);
    setSelectedSystemIds([]);
    setSelectedCustomIds([]);
  }, []);

  const handleGetTagParams = useCallback(() => {
    const systemTagNames = selectedSystemIds
      .map((id) => systemTags.find((r) => r.id === id)?.tagName)
      .filter((r) => Boolean(r)) as string[];
    const customTagNames = selectedCustomIds
      .map((id) => customTags.find((r) => r.id === id)?.tagName)
      .filter((r) => Boolean(r)) as string[];

    const tagNames = [...systemTagNames, ...customTagNames];
    const tagIds = [...selectedSystemIds, ...selectedCustomIds];
    return { tagNames, tagIds };
  }, [selectedSystemIds, selectedCustomIds, systemTags, customTags]);

  const handleRemoveSelectedTags = useCallback(() => {
    if (isRequired && !selectedSystemIds.length && !selectedCustomIds.length) {
      msgWarn('请选择标签');
      return;
    }

    const params = handleGetTagParams();
    onRemove?.(params, handleCancel);
  }, [
    isRequired,
    selectedSystemIds.length,
    selectedCustomIds.length,
    handleGetTagParams,
    onRemove,
    handleCancel,
  ]);

  const handleOkSelectedTags = useCallback(() => {
    if (isRequired && !selectedSystemIds.length && !selectedCustomIds.length) {
      msgWarn('请选择标签');
      return;
    }

    const params = handleGetTagParams();
    onOk?.(params, handleCancel);
  }, [
    isRequired,
    selectedSystemIds.length,
    selectedCustomIds.length,
    handleGetTagParams,
    onOk,
    handleCancel,
  ]);

  const handleDeleteTag = useCallback(
    async (item: OmsOrderTagDTO) => {
      let canDelete = true;
      if (onBeforeDelete) {
        canDelete = await onBeforeDelete(item);
      }
      if (!canDelete) {
        return;
      }

      const res = await deleteTagAsync({
        ids: item.id,
      });

      if (res.success) {
        setSelectedCustomIds((prev) => prev.filter((r) => r !== item.id));
        handleSearch();
      }
    },
    [handleSearch, deleteTagAsync, onBeforeDelete],
  );

  /** 清空 */
  const handleClearSelected = useCallback(() => {
    setSelectedSystemIds([]);
    setSelectedCustomIds([]);
  }, []);

  const handleSaveCustomOrderTag = useCallback(
    async (tagName: string, id?: string | number) => {
      const params: BasicTagSaveParams = {
        tagName,
        tagType,
      };
      if (id) {
        params.id = id;
      }

      const res = await saveRunAsync(params);
      if (res.success) {
        handleSearch();
      }
    },
    [handleSearch, saveRunAsync, tagType],
  );

  return {
    ...props,
    scene,
    confirmLoading,
    open,
    searchValue,
    showAddInput,
    selectedSystemIds,
    selectedCustomIds,
    queryLoading,
    systemTags,
    customTags,
    setSearchValue,
    setShowAddInput,
    setSelectedSystemIds,
    setSelectedCustomIds,
    trigger,
    handleShowModal,
    handleCancelAdd,
    handleSearch,
    handleReset,
    handleCancel,
    handleRemoveSelectedTags,
    handleOkSelectedTags,
    handleDeleteTag,
    handleClearSelected,
    handleSaveCustomOrderTag,
    okBtnText: getOkBtnText(),
  };
};
