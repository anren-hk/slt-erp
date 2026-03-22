import { Cascader } from 'antd';
import type { ApiCascaderProps } from './types';
import { useQuery } from '@slt/net-query';
import { useMemo } from 'react';
import { findTreePathByValue } from './utils';
import type { CascaderProps } from 'antd/lib';
import type { DefaultOptionType } from 'antd/es/cascader';

export const ApiCascader = <
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
>(
  props: ApiCascaderProps<OptionType, ValueField>,
) => {
  const {
    labelInValue,
    onlyLeaf = true,
    value,
    onChange,
    request,
    params,
    options,
    fieldNames,
    ...rest
  } = props;

  const { data, isLoading, reload } = useQuery(
    typeof request === 'function' ? request(params ?? {}) : request,
  );

  const handleDropdownVisibleChange = (visible: boolean) => {
    if (visible) {
      reload();
    }
  };

  const handleOnChange: CascaderProps['onChange'] = (
    onChangeValue,
    selectOptions,
  ) => {
    let value = selectOptions;
    if (!labelInValue) {
      value = selectOptions?.map((item) => item[fieldNames?.value ?? 'value']);
    }

    if (onlyLeaf) {
      onChange?.(value?.length > 0 ? value.at(-1) : undefined);
    } else {
      onChange?.(value);
    }
  };

  const finalValue = useMemo(() => {
    if (!value) {
      return value;
    }

    if (onlyLeaf && data?.length > 0) {
      const targetValue = labelInValue
        ? value?.[fieldNames?.value ?? 'value']
        : value;
      // 通过最后节点，取path节点
      return findTreePathByValue({
        targetValue,
        options: data ?? [],
        fieldNames,
      })?.map((item) => item[fieldNames?.value ?? 'value']);
    }

    if (labelInValue) {
      return Array.isArray(value)
        ? value.map((item) => item?.[fieldNames?.value ?? 'value'])
        : value?.[fieldNames?.value ?? 'value'];
    }
  }, [onlyLeaf, value, data, labelInValue, fieldNames]);

  return (
    <Cascader
      value={isLoading ? undefined : finalValue}
      loading={isLoading}
      options={data}
      onDropdownVisibleChange={handleDropdownVisibleChange}
      fieldNames={fieldNames}
      {...rest}
      onChange={handleOnChange}
    />
  );
};
