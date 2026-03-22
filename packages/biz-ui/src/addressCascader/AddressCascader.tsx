import { Cascader } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { forwardRef, useImperativeHandle } from 'react';
import type { AddressCascaderProps, AddressCascaderRef } from './types';
import { useAddressCascader } from './useAddressCascader';

const useStyles = createStyles(({ prefixCls, css }) => ({
  cascader_popup: css`
    .${prefixCls}-cascader-menu-empty {
      justify-content: center;
    }
  `,
}));

export const AddressCascader = forwardRef<
  AddressCascaderRef,
  AddressCascaderProps
>((props, ref) => {
  const {
    options,
    selectedValue,
    fieldNames,
    popupClassName,
    onLoadData,
    onCascaderChange,
    onDropdownVisibleChange,
    onManualTriggerEcho,
    ...rest
  } = useAddressCascader(props);

  const { styles } = useStyles();

  useImperativeHandle(ref, () => ({
    onManualTriggerEcho,
  }));

  return (
    <Cascader
      placeholder="请选择地址"
      fieldNames={fieldNames}
      popupClassName={`${styles.cascader_popup} ${popupClassName}`}
      {...rest}
      options={options}
      // 解决组件初始化先显示value再回显label的问题
      value={options.length > 0 ? selectedValue : undefined}
      loadData={onLoadData}
      onChange={onCascaderChange}
      onDropdownVisibleChange={onDropdownVisibleChange}
    />
  );
});
