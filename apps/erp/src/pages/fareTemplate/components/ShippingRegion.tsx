import { Cascader, type CascaderProps } from '@slt/base-ui';
import { useRegionTreeData, type RegionTreeOption } from '@slt/biz-ui';
import { useMemo } from 'react';

interface Props {
  value?: RegionTreeOption[];
  onChange?: (value: RegionTreeOption[]) => void;
}

export const ShippingRegion = (props: Props) => {
  const { value, onChange, ...rest } = props;

  const formatValue = useMemo(() => {
    return value?.map((item) => item.value);
  }, [value]);

  const handleChange: CascaderProps<RegionTreeOption, 'value'>['onChange'] = (
    _,
    selectedOptions,
  ) => {
    onChange?.(selectedOptions);
  };

  const { treeData } = useRegionTreeData({ level: 2 });

  return (
    <Cascader
      options={treeData}
      value={formatValue}
      onChange={handleChange}
      placeholder="请选择发货地区"
      {...rest}
    />
  );
};
