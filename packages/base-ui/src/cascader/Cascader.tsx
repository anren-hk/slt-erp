import { Cascader as AntdCascader } from 'antd';
import type { CascaderProps, DefaultOptionType } from 'antd/es/cascader';
import { clsx } from 'clsx';
import type { ReactElement } from 'react';
import { useStyles } from './styles';

type SingleCascaderProps<
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
> = Omit<CascaderProps<OptionType, ValueField, false>, 'multiple'> & {
  multiple?: false;
};

type MultipleCascaderProps<
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
> = Omit<CascaderProps<OptionType, ValueField, true>, 'multiple'> & {
  multiple: true;
};

/**
 * 基于antd的Cascader封装
 * - 限制每一列的最大宽度
 *
 * @author anye
 * @date 2024-11-20
 */
export const Cascader = <
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
>(
  props:
    | SingleCascaderProps<OptionType, ValueField>
    | MultipleCascaderProps<OptionType, ValueField>,
): ReactElement => {
  const { popupClassName, ...restProps } = props;

  const { styles } = useStyles();

  return (
    <AntdCascader
      {...restProps}
      popupClassName={clsx(styles.cascaderPopup, popupClassName)}
    />
  );
};

Cascader.Panel = AntdCascader.Panel;

Cascader.SHOW_CHILD = AntdCascader.SHOW_CHILD;
Cascader.SHOW_PARENT = AntdCascader.SHOW_PARENT;
