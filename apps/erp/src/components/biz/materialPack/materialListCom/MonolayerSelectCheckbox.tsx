import { forwardRef, useImperativeHandle, useMemo } from 'react';
import { ResourceEnum } from './data';
import { Checkbox, message } from '@slt/base-ui';

interface MonolayerSelectCheckboxProps {
  materialList: any[];
  selectMaterialKey: any[];
  onSelectChange: (items: any[]) => void;
  setData: (data: { selectMaterialKey: any[] }) => void;
  selectionMode: 'both' | 'folders' | 'files';
  allowedFileTypes: string[];
}

export const MonolayerSelectCheckbox = forwardRef<
  { handleSelectItem: (key: string, item: any) => void },
  MonolayerSelectCheckboxProps
>((props, ref) => {
  const {
    materialList,
    selectMaterialKey,
    onSelectChange,
    setData,
    selectionMode,
    allowedFileTypes,
  } = props;
  useImperativeHandle(ref, () => ({
    handleSelectItem,
  }));

  const shouldShowCheckbox = (item) => {
    return item.type === ResourceEnum.文件夹
      ? ['both', 'folders'].includes(selectionMode)
      : ['both', 'files'].includes(selectionMode) &&
          (allowedFileTypes.length === 0 ||
            allowedFileTypes.some(
              (t) => t.toLowerCase() === item?.fileSuffix?.toLowerCase(),
            ));
  };

  const handleToggleSelectAll = (e) => {
    e.stopPropagation();

    // 过滤有效项
    const validItems = materialList.filter(shouldShowCheckbox);
    if (validItems.length === 0) {
      message.warning('当前文件夹下暂无可选择的素材！');
      return;
    }
    if (selectMaterialKey.length === validItems.length) {
      setData({ selectMaterialKey: [] });
      onSelectChange([]);
    } else {
      setData({ selectMaterialKey: validItems });
      onSelectChange(validItems);
    }
  };

  const handleSelectItem = (key: string, item) => {
    setData((prevData) => {
      const existingIndex = prevData.selectMaterialKey.findIndex(
        (k) => k.key === key,
      );

      // 增加有效性检查
      if (!shouldShowCheckbox(item)) {
        return prevData;
      }

      if (existingIndex !== -1) {
        return {
          ...prevData,
          selectMaterialKey: prevData.selectMaterialKey.filter(
            (k) => k.key !== key,
          ),
        };
      }

      return {
        ...prevData,
        selectMaterialKey: [...prevData.selectMaterialKey, { key, ...item }],
      };
    });
  };

  // 修改全选状态判断逻辑
  const validSelectedCount = selectMaterialKey?.filter((item) =>
    shouldShowCheckbox(item),
  ).length;

  const validTotalCount = materialList?.filter(shouldShowCheckbox).length;

  const checked = useMemo(
    () => validSelectedCount === validTotalCount && validTotalCount > 0,
    [validSelectedCount, validTotalCount],
  );

  const indeterminate = useMemo(
    () => validSelectedCount > 0 && validSelectedCount < validTotalCount,
    [validSelectedCount, validTotalCount],
  );

  return (
    <>
      {validTotalCount > 0 ? (
        <Checkbox
          checked={checked}
          indeterminate={indeterminate}
          onChange={handleToggleSelectAll}
        >
          已选择 {validSelectedCount} 个文件/文件夹
        </Checkbox>
      ) : null}
    </>
  );
});
