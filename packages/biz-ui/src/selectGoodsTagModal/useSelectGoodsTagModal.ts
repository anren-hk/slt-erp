import { useMutation } from '@slt/net-query';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  basicTagBatchDelete,
  basicTagListTenantTag,
  basicTagSave,
  BasicTagType,
  type BasicTagSaveParams,
} from '@slt/services';
import {
  type BaseGoodsTagDTO,
  type BatchOperationType,
  type SelectGoodsTagModalProps,
} from './types';
import { msgWarn, type CheckboxChangeEvent, type ModalRef } from '@slt/base-ui';
import type { OptionKey } from '../operableOptionGroup/OperableOptionGroup.types';
import { getSystemTagTip } from './utils';

export const useSelectGoodsTagModal = (props: SelectGoodsTagModalProps) => {
  const {
    isRequired = true,
    scene = 'normal',
    title = '请选择商品标签',
    trigger,
    saveText = '确定',
    rowTagNum = 4,
    customCanOperable = true,
    selectedTags: defaultSelectedTags,
    onBeforeTrigger: onBeforeTriggerCallback,
    onOk: onOkCallback,
  } = props;

  const isBatch = scene === 'batch';

  const [tags, setTags] = useState<BaseGoodsTagDTO[]>([]);
  const [selectedTags, setSelectedTags] = useState<BaseGoodsTagDTO[]>([]);
  const [showAddInput, setShowAddInput] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [batchOperationType, setBatchOperationType] =
    useState<BatchOperationType>('add');

  const systemTags = useMemo(() => {
    return tags
      .filter((tag) => tag.tagType === BasicTagType.系统商品标签)
      .map((item) => ({
        ...item,
        tip: getSystemTagTip(item.label),
      }));
  }, [tags]);
  const customTags = useMemo(() => {
    return tags.filter((tag) => tag.tagType === BasicTagType.商品标签);
  }, [tags]);

  const systemSelectedTags = useMemo(() => {
    return selectedTags.filter(
      (tag) => tag.tagType === BasicTagType.系统商品标签,
    );
  }, [selectedTags]);
  const customSelectedTags = useMemo(() => {
    return selectedTags.filter((tag) => tag.tagType === BasicTagType.商品标签);
  }, [selectedTags]);

  const systemCheckAll = useMemo(() => {
    return (
      !!systemTags.length &&
      systemTags.every((tag) =>
        systemSelectedTags.some(
          (selectedTag) => selectedTag.value === tag.value,
        ),
      )
    );
  }, [systemTags, systemSelectedTags]);

  const customCheckAll = useMemo(() => {
    return (
      !!customTags.length &&
      customTags.every((tag) =>
        customSelectedTags.some(
          (selectedTag) => selectedTag.value === tag.value,
        ),
      )
    );
  }, [customTags, customSelectedTags]);

  const checkAll = useMemo(() => {
    return (
      !!tags.length &&
      tags.every((tag) =>
        selectedTags.some((selectedTag) => selectedTag.value === tag.value),
      )
    );
  }, [tags, selectedTags]);

  const systemIndeterminate = useMemo(() => {
    return (
      !systemCheckAll &&
      systemTags.some((tag) =>
        systemSelectedTags.some(
          (selectedTag) => selectedTag.value === tag.value,
        ),
      )
    );
  }, [systemCheckAll, systemTags, systemSelectedTags]);

  const customIndeterminate = useMemo(() => {
    return (
      !customCheckAll &&
      customTags.some((tag) =>
        customSelectedTags.some(
          (selectedTag) => selectedTag.value === tag.value,
        ),
      )
    );
  }, [customCheckAll, customTags, customSelectedTags]);

  const indeterminate = useMemo(() => {
    return (
      !checkAll &&
      tags.some((tag) =>
        selectedTags.some((selectedTag) => selectedTag.value === tag.value),
      )
    );
  }, [checkAll, tags, selectedTags]);

  const modalRef = useRef<ModalRef>(null);

  const { isMutating: initLoading, mutate: queryTag } = useMutation(
    basicTagListTenantTag,
  );
  const { mutate: saveTag } = useMutation(basicTagSave);
  const { mutate: deleteTag } = useMutation(basicTagBatchDelete);

  /** 获取&查询 标签 */
  const getTagRequest = useCallback(
    async (searchTagName?: string) => {
      const [systemTags, customTags] = await Promise.all([
        queryTag({
          tagType: BasicTagType.系统商品标签,
          tagName: searchTagName,
          enable: true,
        }),
        queryTag({
          tagType: BasicTagType.商品标签,
          tagName: searchTagName,
          enable: true,
        }),
      ]);

      const list: BaseGoodsTagDTO[] = [];
      if (systemTags.success && systemTags.data?.list) {
        list.push(
          ...systemTags.data.list.map((r) => ({
            tagType: BasicTagType.系统商品标签,
            value: r.id,
            label: r.tagName,
          })),
        );
      }

      if (customTags.success && customTags.data?.list) {
        list.push(
          ...customTags.data.list.map((r) => ({
            tagType: BasicTagType.商品标签,
            value: r.id,
            label: r.tagName,
          })),
        );
      }

      setTags(list);

      return list;
    },
    [queryTag],
  );

  const handleClearSelected = useCallback(() => {
    setSelectedTags([]);
  }, []);

  const onCancel = useCallback(() => {
    setShowAddInput(false);
    setBatchOperationType('add');
    setSearchValue('');
  }, []);

  const onBeforeTrigger = useCallback(async () => {
    const result = (await onBeforeTriggerCallback?.()) ?? true;
    if (!result) {
      return false;
    }

    void getTagRequest().then((list) => {
      setSelectedTags(
        (defaultSelectedTags ?? [])
          .map((item) => list.find((val) => val.value === item.value))
          .filter((item) => !!item),
      );
    });

    return true;
  }, [defaultSelectedTags, getTagRequest, onBeforeTriggerCallback]);

  const handleShowAddInput = useCallback(() => {
    setShowAddInput(true);
  }, []);

  const handleSearch = useCallback(() => {
    void getTagRequest(searchValue);
  }, [getTagRequest, searchValue]);

  const handleReset = useCallback(() => {
    setSearchValue('');
    void getTagRequest('');
  }, [getTagRequest]);

  /** 删除标签 */
  const handleDeleteTag = useCallback(
    async (item: BaseGoodsTagDTO) => {
      const { success } = await deleteTag({
        ids: item.value,
      });

      if (success) {
        handleSearch();

        setSelectedTags((prev) =>
          prev.filter((tag) => tag.value !== item.value),
        );
      }
    },
    [deleteTag, handleSearch],
  );

  /** 保存自定义标签 */
  const handleSaveCustomTag = useCallback(
    async (tagName: string, id?: string | number) => {
      const params: BasicTagSaveParams = {
        tagType: BasicTagType.商品标签,
        tagName,
      };
      if (id) {
        // 存在id，说明是编辑自定义标签
        params.id = id;
      }

      const { success, data } = await saveTag(params);
      if (success && data) {
        handleSearch();
      }
    },
    [handleSearch, saveTag],
  );

  /** 取消添加自定义标签 */
  const handleCancelAdd = useCallback(() => {
    setShowAddInput(false);
  }, []);

  const handleOk = useCallback(
    async (cb: () => void) => {
      if (isRequired && !selectedTags.length) {
        msgWarn('请选择商品标签');
        return;
      }

      const result = await onOkCallback?.(
        selectedTags,
        isBatch ? batchOperationType : undefined,
      );

      if (result) {
        cb();
      }
    },
    [isRequired, selectedTags, onOkCallback, isBatch, batchOperationType],
  );

  /** 设置批量操作类型 */
  const setBatchOperationTypeTrigger = useCallback(
    (value: BatchOperationType) => {
      setBatchOperationType(value);
    },
    [],
  );

  /** 选项组变化 */
  const handleOptionGroupChange = useCallback(
    (value: OptionKey | OptionKey[], isSystem: boolean) => {
      setSelectedTags((prevSelectedTags) => {
        const newSelectedIds = (value as OptionKey[]).map((r) => String(r));

        const selectedSystemTags = prevSelectedTags.filter(
          (tag) => tag.tagType === BasicTagType.系统商品标签,
        );
        const selectedCustomTags = prevSelectedTags.filter(
          (tag) => tag.tagType === BasicTagType.商品标签,
        );

        /**
         * 当前未显示但之前选中的标签
         * 如果isSystem为true，则获取当前未显示但之前选中的系统标签
         * 如果isSystem为false，则获取当前未显示但之前选中的自定义标签
         * 因为另外一个类型就直接不修改就行
         */
        const notCurrentSelectedTags = (
          isSystem ? selectedSystemTags : selectedCustomTags
        ).filter((tag) => !tags.some((t) => t.value === tag.value));

        const currentSelectedTags = tags.filter((tag) =>
          newSelectedIds.includes(tag.value),
        );

        return [
          ...currentSelectedTags,
          ...notCurrentSelectedTags,
          ...(isSystem ? selectedCustomTags : selectedSystemTags),
        ];
      });
    },
    [tags],
  );

  /**
   * 系统标签全选 或者 全选取消
   * 注意这里只是对当前显示的系统标签进行全选或者全选取消，不会影响其他未显示的系统标签
   */
  const handleSystemCheckAllChange = useCallback(
    (e: CheckboxChangeEvent) => {
      // 当前未显示但之前选中的系统标签
      const notCurrentSelectedSystemTags = selectedTags.filter(
        (tag) => !systemTags.some((t) => t.value === tag.value),
      );

      if (e.target.checked) {
        setSelectedTags([...systemTags, ...notCurrentSelectedSystemTags]);
      } else {
        setSelectedTags(notCurrentSelectedSystemTags);
      }
    },
    [selectedTags, systemTags],
  );

  /**
   * 自定义标签全选 或者 全选取消
   * 注意这里只是对当前显示的自定义标签进行全选或者全选取消，不会影响其他未显示的自定义标签
   */
  const handleCustomCheckAllChange = useCallback(
    (e: CheckboxChangeEvent) => {
      // 当前未显示但之前选中的自定义标签
      const notCurrentSelectedCustomTags = selectedTags.filter(
        (tag) => !customTags.some((t) => t.value === tag.value),
      );

      if (e.target.checked) {
        setSelectedTags([...customTags, ...notCurrentSelectedCustomTags]);
      } else {
        setSelectedTags(notCurrentSelectedCustomTags);
      }
    },
    [selectedTags, customTags],
  );

  const handleCheckAllChange = useCallback(
    (e: CheckboxChangeEvent) => {
      // 当前未显示但之前选中的标签
      const notCurrentSelectedCustomTags = selectedTags.filter(
        (tag) => !tags.some((t) => t.value === tag.value),
      );

      if (e.target.checked) {
        setSelectedTags([...tags, ...notCurrentSelectedCustomTags]);
      } else {
        setSelectedTags(notCurrentSelectedCustomTags);
      }
    },
    [selectedTags, tags],
  );

  const open = useCallback(async () => {
    const result = await onBeforeTrigger();
    if (!result) {
      return;
    }

    modalRef.current?.onOpen();
  }, [onBeforeTrigger]);

  const close = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  return {
    tags,
    systemTags,
    customTags,
    selectedTags,
    showAddInput,
    searchValue,
    batchOperationType,
    initLoading,
    systemCheckAll,
    customCheckAll,
    systemIndeterminate,
    customIndeterminate,
    indeterminate,
    checkAll,
    isBatch,
    title,
    trigger,
    saveText,
    rowTagNum,
    customCanOperable,
    modalRef,
    open,
    close,
    handleOk,
    setSearchValue,
    setSelectedTags,
    onCancel,
    onBeforeTrigger,
    handleSearch,
    handleShowAddInput,
    handleReset,
    handleDeleteTag,
    handleCancelAdd,
    handleSaveCustomTag,
    handleClearSelected,
    setBatchOperationTypeTrigger,
    handleOptionGroupChange,
    handleSystemCheckAllChange,
    handleCustomCheckAllChange,
    handleCheckAllChange,
  };
};
