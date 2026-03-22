import { Checkbox, Radio } from '@slt/base-ui';
import type { OperableOptionGroupProps } from './OperableOptionGroup.types';
import { OptionGroupLayout } from './components/optionGroupLayout/OptionGroupLayout';
import type { OptionKey } from './components/optionGroupLayout/OptionGroupLayout.types';
import { isNil } from 'lodash-es';

/** 带操作图标的选项组
 * * 支持编辑、删除已有选项
 * * 支持新增选项
 */
export const OperableOptionGroup = <T extends 'radio' | 'checkbox'>(
  props: OperableOptionGroupProps<T>,
) => {
  const { type, value, onChange, ...restProps } = props;

  return type === 'checkbox' ? (
    <Checkbox.Group
      className="w-full"
      value={value as OptionKey[]}
      onChange={(value) =>
        onChange?.(value as T extends 'radio' ? OptionKey : OptionKey[])
      }
    >
      <OptionGroupLayout
        {...restProps}
        type="checkbox"
        checkedKeys={value as OptionKey[]}
      />
    </Checkbox.Group>
  ) : (
    <Radio.Group
      className="w-full"
      value={Array.isArray(value) ? value?.[0] : value}
      onChange={(e) => onChange?.(e.target.value)}
    >
      <OptionGroupLayout
        {...restProps}
        type="radio"
        checkedKeys={
          (isNil(value) || Array.isArray(value)
            ? value
            : [value]) as OptionKey[]
        }
      />
    </Radio.Group>
  );
};
