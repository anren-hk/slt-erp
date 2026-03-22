import type { InputProps as AntdInputProps, InputRef } from 'antd';
import { Input as AntdInput } from 'antd';
import { forwardRef, useState } from 'react';

export type InputProps = AntdInputProps & {
  /**
   * 自动trim输入值的前后空格
   * * @default = true
   */
  autoTrim?: boolean;
};

const Input = forwardRef<InputRef, InputProps>((props, ref) => {
  const {
    autoTrim = true,
    value: propsValue,
    defaultValue,
    onChange,
    onBlur,
    ...rest
  } = props;

  const [innerValue, setInnerValue] = useState(defaultValue);

  const handleBlur: InputProps['onBlur'] = (e) => {
    const trimmedValue = autoTrim ? e.target.value.trim() : e.target.value;

    // 数据没有变，不触发onChange
    if (trimmedValue !== e.target.value) {
      setInnerValue(trimmedValue);
      e.target.value = trimmedValue;
      onChange?.(e);
    }

    onBlur?.(e);
  };

  const handleChange: InputProps['onChange'] = (e) => {
    const value = e.target.value;
    setInnerValue(value);
    onChange?.(e);
  };

  // props上存在value说明是受控组件或者是受form控制的
  const getValue = () =>
    Object.prototype.hasOwnProperty.call(props, 'value')
      ? propsValue
      : innerValue;

  return (
    <AntdInput
      ref={ref}
      value={getValue()}
      onBlur={handleBlur}
      onChange={handleChange}
      autoComplete="new-password"
      {...rest}
    />
  );
});

export { Input };
