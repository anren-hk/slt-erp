import { useCallback, useMemo } from 'react';

import { Select } from '@slt/base-ui';
import { isObject } from 'lodash-es';

/**
 * 处理options里有other选项的场景
 */
export const SpecialOptionsSelect = (props: {
  options: Array<{ label: string; value: string }>;
  value?: string | { value: string; label: string };
  onChange?: (
    value: string | { value: string; label: string } | undefined,
  ) => void;
}) => {
  const { options, value: propsValue, onChange: propsOnChange } = props;

  const value = useMemo(() => {
    if (isObject(propsValue)) {
      /** options里有other 的选项*/
      return propsValue;
    } else {
      return options.find((option) => option.value === propsValue);
    }
  }, [options, propsValue]);

  const handleChange = useCallback(
    (values: { value: string; label: string }) => {
      /** 清空 */
      if (!values) {
        propsOnChange?.(undefined);
        return;
      }

      /** options里有other 的选项，value小于0 */
      if (Number(values?.value) < 0) {
        propsOnChange?.({
          label: values.label,
          value: values.value,
        });
      } else {
        propsOnChange?.(values.value);
      }
    },
    [propsOnChange],
  );

  return (
    <Select
      options={options}
      placeholder="请选择"
      allowClear
      labelInValue
      showSearch
      optionFilterProp="label"
      value={value}
      onChange={handleChange}
    />
  );
};
