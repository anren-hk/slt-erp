import { Checkbox, FlagFilled, type CheckboxProps } from '@slt/base-ui';
import type { OrderStrategyOption } from '@slt/services';
import { useMemo } from 'react';

type Props = {
  options: OrderStrategyOption[];
  checkboxProps?: Omit<CheckboxProps, 'options'>;
  value?: (string | number)[];
  onChange?: (value?: (string | number)[]) => void;
};

/**
 * @name 旗帜复选项组
 */
export const FlagCheckboxGroup = (props: Props) => {
  const { options, checkboxProps, value, onChange } = props;

  const groupOptions = useMemo(
    () =>
      options.map((item) => {
        const { value = '', key } = item;
        return {
          value: key,
          label:
            Number(key) === 0 ? (
              <div className="w-[45px]">无旗帜</div>
            ) : (
              <FlagFilled
                className="w-[45px] text-[20px]"
                style={{ color: value }}
              />
            ),
        };
      }),
    [options],
  );

  return (
    <Checkbox.Group
      {...checkboxProps}
      value={value}
      options={groupOptions}
      onChange={(val) => onChange?.(val)}
    />
  );
};
