import type { InputRef } from 'antd';
import { Input as AntdInput } from 'antd';
import type { SearchProps as AntdSearchProps } from 'antd/es/input';
import { forwardRef, useState } from 'react';

const { Search: AntdSearch } = AntdInput;

export type SearchProps = AntdSearchProps & {
  /**
   * 自动trim输入值的前后空格
   * * @default = true
   */
  autoTrim?: boolean;
};

const Search = forwardRef<InputRef, SearchProps>((props, ref) => {
  const {
    autoTrim = true,
    value: propsValue,
    defaultValue,
    onChange,
    onBlur,
    onSearch,
    ...rest
  } = props;

  const [innerValue, setInnerValue] = useState(defaultValue);

  const handleBlur: SearchProps['onBlur'] = (e) => {
    const trimmedValue = autoTrim ? e.target.value.trim() : e.target.value;
    setInnerValue(trimmedValue);
    onBlur?.(e);
    e.target.value = trimmedValue;
    onChange?.(e);
  };

  const handleSearch: SearchProps['onSearch'] = (value, e) => {
    const trimmedValue = autoTrim ? value.trim() : value;
    setInnerValue(trimmedValue);
    onSearch?.(trimmedValue, e);
  };

  const handleChange: SearchProps['onChange'] = (e) => {
    const value = e.target.value;
    setInnerValue(value);
    onChange?.(e);
  };

  const getValue = () =>
    Object.prototype.hasOwnProperty.call(props, 'value')
      ? propsValue
      : innerValue;

  return (
    <AntdSearch
      ref={ref}
      value={getValue()}
      onBlur={handleBlur}
      onChange={handleChange}
      onSearch={handleSearch}
      {...rest}
    />
  );
});

export { Search };
