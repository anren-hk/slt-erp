import { useMemo } from 'react';
import { FlagFilled, Radio } from '@slt/base-ui';
import type { RadioGroupProps } from '@slt/base-ui';
import type { OrderStrategyOption } from '@slt/services';

type Props = {
  options: OrderStrategyOption[];
  radioProps?: Omit<RadioGroupProps, 'options'>;
  value?: string | number;
  onChange?: (value?: string | number) => void;
};

/**
 * @name 旗帜单选项组
 */
export const FlagRadioGroup = (props: Props) => {
  const { options, value, radioProps, onChange } = props;

  const getLabel = (key: number | string, value: string) => {
    if (Number(key) === 0) {
      return '无旗帜';
    }
    if (Number(key) === -1) {
      return '保持不变';
    }
    return <FlagFilled className="text-[20px]" style={{ color: value }} />;
  };

  const radioOptions = useMemo(
    () =>
      options.map((item) => {
        const { value = '', key } = item;
        return {
          value: key,
          label: getLabel(key, value),
        };
      }),
    [options],
  );

  return (
    <Radio.Group
      {...radioProps}
      value={value}
      options={radioOptions}
      onChange={(e) => onChange?.(e.target.value)}
    />
  );
};
