import { Checkbox, message } from '@slt/base-ui';
import { forwardRef, useCallback, useImperativeHandle, useMemo } from 'react';
import { ResourceEnum } from './data';

interface CrossLayerSelectCheckboxProps {
  materialList: any[];
  selectMaterialKey: Record<string, any>;
  onSelectChange: (items: any[]) => void;
  setData: (data: any) => void;
  allowedFileTypes?: string[];
  selectionMode?: 'both' | 'folders' | 'files';
}

const CrossLayerSelectCheckbox = forwardRef<any, CrossLayerSelectCheckboxProps>(
  (props, ref) => {
    const {
      materialList,
      selectMaterialKey,
      onSelectChange,
      setData,
      allowedFileTypes = [],
      selectionMode = 'both',
    } = props;
    useImperativeHandle(ref, () => ({
      handleSelectItem,
    }));

    const handleToggleSelectAll = useCallback(
      (e) => {
        e.stopPropagation();

        // 获取当前层级有效的checkbox项
        const validItems = materialList.filter((item) => {
          const shouldShowCheckbox =
            item.type === ResourceEnum.文件夹
              ? ['both', 'folders'].includes(selectionMode)
              : ['both', 'files'].includes(selectionMode) &&
                (allowedFileTypes.length === 0 ||
                  allowedFileTypes.some(
                    (type) =>
                      type.toLowerCase() === item?.fileSuffix?.toLowerCase(),
                  ));
          return shouldShowCheckbox;
        });
        if (validItems.length === 0) {
          message.warning('当前文件夹下暂无可选择的素材！');
          return;
        }

        // 仅处理有效项
        const currentLayerKeys = validItems.map((item) => item.key);

        const allSelected = currentLayerKeys.every(
          (key) => selectMaterialKey[key]?.checked,
        );

        const newSelectMaterialKey = { ...selectMaterialKey };

        currentLayerKeys.forEach((key) => {
          newSelectMaterialKey[key] = {
            ...newSelectMaterialKey[key],
            checked: !allSelected,
          };
        });

        const selectItem = Object.keys(newSelectMaterialKey)
          .filter((key) => newSelectMaterialKey[key]?.checked)
          .map((key) => newSelectMaterialKey[key])
          // 按当前列表顺序排序
          .sort(
            (a, b) =>
              materialList.findIndex((item) => item.key === a.key) -
              materialList.findIndex((item) => item.key === b.key),
          );
        setData({ selectMaterialKey: newSelectMaterialKey });
        onSelectChange(selectItem);
      },
      [
        allowedFileTypes,
        materialList,
        onSelectChange,
        selectMaterialKey,
        selectionMode,
        setData,
      ],
    );

    const handleSelectItem = useCallback(
      (key: string, item) => {
        setData((prevData) => {
          const newSelectMaterialKey = {
            ...prevData.selectMaterialKey,
            [key]: {
              ...item,
              checked: !prevData.selectMaterialKey[key].checked,
            },
          };

          const selectItem = Object.keys(newSelectMaterialKey)
            .filter((key) => newSelectMaterialKey[key]?.checked)
            .map((key) => newSelectMaterialKey[key])
            // 按当前列表顺序排序
            .sort(
              (a, b) =>
                materialList.findIndex((item) => item.key === a.key) -
                materialList.findIndex((item) => item.key === b.key),
            );

          onSelectChange(selectItem);
          return { ...prevData, selectMaterialKey: newSelectMaterialKey };
        });
      },
      [materialList, onSelectChange, setData],
    );

    const totalCrossSelected = useMemo(() => {
      return Object.keys(selectMaterialKey).filter(
        (key) => selectMaterialKey[key].checked,
      ).length;
    }, [selectMaterialKey]);

    const alreadySelected = useMemo(() => {
      return materialList?.filter(
        (item) => selectMaterialKey[item.key]?.checked,
      ).length;
    }, [selectMaterialKey, materialList]);

    return (
      <>
        {materialList.length ? (
          <Checkbox
            checked={materialList.every(
              (item) => selectMaterialKey[item.key]?.checked,
            )}
            indeterminate={
              materialList.some((item) => selectMaterialKey[item.key]?.checked)
                ? !materialList.every(
                    (item) => selectMaterialKey[item.key]?.checked,
                  )
                : null
            }
            onChange={handleToggleSelectAll}
          >
            已选择 {alreadySelected} 个{' '}
            {totalCrossSelected != alreadySelected ? (
              <>（共 {totalCrossSelected} 个跨层选中）</>
            ) : null}
          </Checkbox>
        ) : null}
      </>
    );
  },
);

export default CrossLayerSelectCheckbox;
