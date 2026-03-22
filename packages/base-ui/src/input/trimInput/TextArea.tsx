import type { InputRef } from 'antd';
import { Input as AntdInput } from 'antd';
import type { TextAreaProps as AntdTextAreaProps } from 'antd/es/input';
import { forwardRef, useState } from 'react';

const { TextArea: AntdTextArea } = AntdInput;

export type TextAreaProps = AntdTextAreaProps & {
  /**
   * 自动trim输入值的前后空格
   * * @default = true
   */
  autoTrim?: boolean;
};

const TextArea = forwardRef<InputRef, TextAreaProps>((props, ref) => {
  const {
    autoTrim = true,
    value: propsValue,
    defaultValue,
    onChange,
    onBlur,
    ...rest
  } = props;

  const [innerValue, setInnerValue] = useState(defaultValue);

  const handleBlur: TextAreaProps['onBlur'] = (e) => {
    const trimmedValue = autoTrim ? e.target.value.trim() : e.target.value;
    setInnerValue(trimmedValue);
    onBlur?.(e);
    e.target.value = trimmedValue;
    onChange?.(e);
  };

  const handleChange: TextAreaProps['onChange'] = (e) => {
    const value = e.target.value;
    setInnerValue(value);
    onChange?.(e);
  };

  const getValue = () =>
    Object.prototype.hasOwnProperty.call(props, 'value')
      ? propsValue
      : innerValue;

  return (
    <AntdTextArea
      ref={ref}
      value={getValue()}
      onBlur={handleBlur}
      onChange={handleChange}
      {...rest}
    />
  );
});

export { TextArea };
