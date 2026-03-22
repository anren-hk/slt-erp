import type { InputRef } from 'antd';
import { Input as AntdInput } from 'antd';
import type { PasswordProps as AntdPasswordProps } from 'antd/es/input';
import { forwardRef, useState } from 'react';

const { Password: AntdPassword } = AntdInput;

export type PasswordProps = AntdPasswordProps & {
  /**
   * 自动trim输入值的前后空格
   * * @default = true
   */
  autoTrim?: boolean;
};

const Password = forwardRef<InputRef, PasswordProps>((props, ref) => {
  const {
    autoTrim = true,
    value: propsValue,
    defaultValue,
    onChange,
    onBlur,
    ...rest
  } = props;

  const [innerValue, setInnerValue] = useState(defaultValue);

  const handleBlur: PasswordProps['onBlur'] = (e) => {
    const trimmedValue = autoTrim ? e.target.value.trim() : e.target.value;
    setInnerValue(trimmedValue);
    onBlur?.(e);
    e.target.value = trimmedValue;
    onChange?.(e);
  };

  const handleChange: PasswordProps['onChange'] = (e) => {
    const value = e.target.value;
    setInnerValue(value);
    onChange?.(e);
  };

  const getValue = () =>
    Object.prototype.hasOwnProperty.call(props, 'value')
      ? propsValue
      : innerValue;

  return (
    <AntdPassword
      ref={ref}
      value={getValue()}
      onBlur={handleBlur}
      onChange={handleChange}
      {...rest}
    />
  );
});

export { Password };
