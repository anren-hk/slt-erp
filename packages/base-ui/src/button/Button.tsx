import type { ButtonProps as AntdButtonProps } from 'antd';
import { Button as AntdButton } from 'antd';
import { useAsyncOnClickLoading } from '../hooks/useAsyncOnClickLoading';
import type { FC } from 'react';
import React, { useMemo } from 'react';
import useStyles from './Button.style';
import { useAuthProps, type AuthId } from '../hooks/useAuthProps';

export type ButtonProps = {
  authId?: AuthId;
  disabled?: boolean | string;
} & Omit<AntdButtonProps, 'disabled'>;

/**
 * 优化Button组件
 * - 支持disabled传入字符串，显示tooltip
 * - 支持onClick方法自动处理promise方法，并暂时loading效果
 */
export const Button: FC<ButtonProps> = (props) => {
  const {
    authId,
    onClick: onCustomClick,
    children,
    className,
    disabled,
    ...rest
  } = props;

  const { styles, cx } = useStyles();

  const { loading, onClick } = useAsyncOnClickLoading<
    React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  >({
    onCustomClick,
  });

  const authProps = useAuthProps({ authId, disabled: !!disabled });

  const disabledText = useMemo(() => {
    const text =
      disabled && typeof disabled === 'string' ? disabled : undefined;

    if (text) {
      return text;
    }

    if (authProps.disabled && typeof authId === 'object') {
      return authId?.tip || '';
    }

    return undefined;
  }, [disabled, authProps.disabled, authId]);

  if (authProps.hidden) {
    return null;
  }

  return (
    <AntdButton
      className={cx(styles.antd_button, className)}
      loading={loading}
      title={disabledText}
      {...rest}
      onClick={onClick}
      disabled={authProps.disabled}
    >
      {children}
    </AntdButton>
  );
};
