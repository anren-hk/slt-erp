import { useCallback, useMemo, useState } from 'react';
import type { CascaderProps } from '@slt/base-ui';
import { useRegionTreeData, type RegionTreeOption } from '@slt/biz-ui';
import type { SelectAddressModalProps } from '../../type';

export const useSelectAddressModal = (props: SelectAddressModalProps) => {
  const { level, defaultValue = [], handleSelected } = props;
  const [visible, setVisible] = useState(false);
  const [selectedValue, setSelectedValue] = useState<RegionTreeOption[][]>([]);

  const { treeData } = useRegionTreeData({ level });

  const value = useMemo(() => {
    return selectedValue?.map((item) => item.map((item) => item.value));
  }, [selectedValue]);

  const showModal = useCallback(() => {
    setSelectedValue(defaultValue);
    setVisible(true);
  }, [defaultValue]);

  const handleCancel = useCallback(() => {
    setVisible(false);
  }, []);

  const handleOk = useCallback(() => {
    handleSelected?.(selectedValue);
    handleCancel();
  }, [handleCancel, handleSelected, selectedValue]);

  const handleChange: CascaderProps<
    RegionTreeOption,
    'value',
    true
  >['onChange'] = useCallback(
    (value: string[][], options: RegionTreeOption[][]) => {
      const newOptions = options?.map((item) =>
        item?.map((item2) => {
          return {
            label: item2?.label,
            value: item2?.value,
          };
        }),
      );
      setSelectedValue(newOptions);
    },
    [],
  );

  const handleClear = useCallback(() => {
    setSelectedValue([]);
  }, []);

  return {
    ...props,
    visible,
    treeData,
    value,
    showModal,
    handleCancel,
    handleOk,
    handleChange,
    handleClear,
  };
};
