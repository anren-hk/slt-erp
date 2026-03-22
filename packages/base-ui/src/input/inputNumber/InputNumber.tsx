import { forwardRef } from 'react';
import { InputNumber as AntdInputNumber } from 'antd';
import type { InputNumberProps as AntdInputNumberProps } from 'antd';

export const InputNumber = forwardRef<HTMLInputElement, AntdInputNumberProps>(
  (props, ref) => {
    const { style, ...rest } = props;

    return (
      <AntdInputNumber
        {...rest}
        ref={ref}
        style={{ width: '100%', ...style }}
      />
    );
  },
);
