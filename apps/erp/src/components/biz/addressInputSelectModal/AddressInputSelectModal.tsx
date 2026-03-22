import { useCallback, useMemo } from 'react';
import type { RegionTreeOption } from '@slt/biz-ui';
import { SelectAddressModal } from './components/selectAddressModal/SelectAddressModal';
import type { AddressInputSelectModalProps } from './type';
import { InputWithSelectAddon } from '../strategyForm/components';

/**省、市、区选择组件 */
export const AddressInputSelectModal = (
  props: AddressInputSelectModalProps,
) => {
  const { level = 3, value, onChange, ...rest } = props;

  const handleSelected = useCallback(
    (value: RegionTreeOption[][]) => {
      onChange?.(value);
    },
    [onChange],
  );

  const inputValue = useMemo(() => {
    const newList =
      value?.map((item) => {
        const { label } = item?.[level - 1] || {};
        return label;
      }) || [];
    //仅显示前5个
    return `${newList?.slice(0, 5)?.join()}${newList?.length > 5 ? '...' : ''}`;
  }, [level, value]);

  return (
    <SelectAddressModal
      {...rest}
      level={level}
      defaultValue={value}
      handleSelected={handleSelected}
      trigger={(onClick) => (
        <InputWithSelectAddon
          disabled
          inputProps={{ placeholder: '请选择' }}
          value={inputValue}
          onClick={onClick}
        />
      )}
    />
  );
};
