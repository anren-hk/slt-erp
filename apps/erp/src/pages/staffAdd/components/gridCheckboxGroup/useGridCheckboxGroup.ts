import type { CheckboxProps } from '@slt/base-ui';
import { useState } from 'react';
import type { GridCheckboxGroupProps } from './GridCheckboxGroup';

export const useGridCheckboxGroup = (props: GridCheckboxGroupProps) => {
  const { value, onChange: onChangeProps, options = [] } = props;

  const [searchWord, setSearchWord] = useState('');

  const valueLength = value?.length ?? 0;

  const checkAll = options.length > 0 ? valueLength === options.length : false;

  const indeterminate = valueLength > 0 && valueLength < options.length;

  const onCheckAllChange: CheckboxProps['onChange'] = (e) => {
    onChangeProps?.(
      e.target.checked ? (options.map((option) => option.value) ?? []) : [],
    );
  };

  const onSingleChange = (option: {
    label: string;
    value: string;
    checked: boolean;
  }) => {
    const { value: checkedValue, checked } = option;
    const newList = checked
      ? [...(value ?? []), checkedValue]
      : (value ?? []).filter((v) => v !== checkedValue);
    onChangeProps?.(newList);
  };

  return {
    options,
    checkAll,
    indeterminate,
    searchWord,
    setSearchWord,
    onCheckAllChange,
    onSingleChange,
  };
};
