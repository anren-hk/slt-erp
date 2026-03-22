import { useMemo } from 'react';
import { InputSelect } from '../InputSelect';
import { getRandomValue } from './utils';

export const PublisherNameInputSelect = (props: {
  options: Array<{ label: string; value: string }>;
  value?: string | { value: string; label: string };
  onChange?: (value: string | { value: string; label: string }) => void;
}) => {
  const { options, value: propsValue, onChange } = props;

  const value = useMemo(() => {
    return (
      options.find((option) => option.value === propsValue) ?? {
        label: propsValue?.label,
      }
    );
  }, [options, propsValue]);

  const handleChange = (values: { value: string; label: string }) => {
    if (Number(values.value) < 0) {
      onChange?.(values);
    } else {
      onChange?.(values.value);
    }
  };
  return (
    <InputSelect
      placeholder="请选择"
      isSpecial={false}
      isExceed={false}
      maxLength={100}
      options={options}
      value={value}
      onChange={handleChange}
      generateNewValue={(text) => ({
        value: getRandomValue(),
        label: text,
      })}
    />
  );
};
