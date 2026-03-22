import { useCallback, useState, useRef } from 'react';
import type { SelectOrderTagsModalProps } from './SelectOrderTagsModal.types';
import { net } from '@slt/net';
import {
  BasicTagType,
  basicTagBatchDelete,
  basicTagSave,
  omsOrderTagList,
  type BasicTagSaveParams,
  type OmsOrderTagDTO,
  type OmsOrderTagListDTO,
} from '@slt/services';
import { msgWarn } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';

export const useSelectOrderTagsModal = (props: SelectOrderTagsModalProps) => {
  const {
    confirmLoading,
    defaultIds = [],
    isOrderStrategy = false,
    isRequired = true,
    queryTagParams = {},
    trigger,
    onRemove,
    onAdd,
  } = props;

  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const [selectedSystemIds, setSelectedSystemIds] = useState<string[]>([]);
  const [selectedCustomIds, setSelectedCustomIds] = useState<string[]>([]);
  const allTagsMapRef = useRef<Map<string, OmsOrderTagDTO>>(new Map());

  const [systemTags, setSystemTags] = useState<OmsOrderTagDTO[]>([]); // 系统标签
  const [customTags, setCustomTags] = useState<OmsOrderTagDTO[]>([]); // 自定义标签

  const { isMutating: queryLoading, mutate: queryRunAsync } = useMutation(
    (params) => omsOrderTagList({ ...params, getAll: true, ...queryTagParams }),
  );
  const { mutate: saveRunAsync } = useMutation(basicTagSave);

  const handleQuery = useCallback(
    async (params?: { tagName?: string }) => {
      const res = await queryRunAsync(params);
      if (res.success && res.data) {
        const { systemTags = [], customTags = [] } = res.data;
        setSystemTags(systemTags);
        setCustomTags(customTags);
        [...systemTags, ...customTags].forEach((tag) => {
          if (tag.id) {
            allTagsMapRef.current.set(String(tag.id), tag);
          }
        });
      }
      return res?.data;
    },
    [queryRunAsync],
  );

  const handleSearch = useCallback(
    (searchName?: string) => {
      handleQuery({ tagName: searchName ?? searchValue });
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
      .map((id) => allTagsMapRef.current.get(id)?.tagName)
      .filter((r) => Boolean(r)) as string[];
    const customTagNames = selectedCustomIds
      .map((id) => allTagsMapRef.current.get(id)?.tagName)
      .filter((r) => Boolean(r)) as string[];

    const tagNames = [...systemTagNames, ...customTagNames];
    const tagIds = [...selectedSystemIds, ...selectedCustomIds];
    return { tagNames, tagIds };
  }, [selectedSystemIds, selectedCustomIds]);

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

  const handleAddSelectedTags = useCallback(() => {
    if (isRequired && !selectedSystemIds.length && !selectedCustomIds.length) {
      msgWarn('请选择标签');
      return;
    }

    const params = handleGetTagParams();
    onAdd?.(params, handleCancel);
  }, [
    isRequired,
    selectedSystemIds.length,
    selectedCustomIds.length,
    handleGetTagParams,
    onAdd,
    handleCancel,
  ]);

  const handleDeleteTag = useCallback(
    async (item: OmsOrderTagDTO) => {
      const res = await net.fetch(
        basicTagBatchDelete({
          ids: item.id,
        }),
      );

      if (res.success) {
        setSelectedCustomIds((prev) => prev.filter((r) => r !== item.id));
        handleSearch();
      }
    },
    [handleSearch],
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
        tagType: BasicTagType['订单标签'],
      };
      if (id) {
        params.id = id;
      }

      const res = await saveRunAsync(params);
      if (res.success) {
        handleSearch();
      }
    },
    [handleSearch, saveRunAsync],
  );

  return {
    ...props,
    confirmLoading,
    open,
    searchValue,
    showAddInput,
    selectedSystemIds,
    selectedCustomIds,
    queryLoading,
    systemTags,
    customTags,
    isOrderStrategy,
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
    handleAddSelectedTags,
    handleDeleteTag,
    handleClearSelected,
    handleSaveCustomOrderTag,
  };
};
