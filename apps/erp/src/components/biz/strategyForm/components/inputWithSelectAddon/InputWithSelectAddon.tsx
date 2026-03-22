import {
  Button,
  EllipsisOutlined,
  Flex,
  Input,
  Space,
  Typography,
} from '@slt/base-ui';
import type { InputWithSelectAddonProps } from './InputWithSelectAddon.types';
import { useCallback } from 'react';
import { createStyles } from 'antd-style';

export const InputWithSelectAddon = (props: InputWithSelectAddonProps) => {
  const {
    inputProps,
    disabled,
    value,
    wrapperClassName,
    showClear,
    onChange,
    onClick,
    onClear,
  } = props;

  const { styles, cx } = useStyles();

  const handleClear = useCallback(() => {
    onClear?.();
    onChange?.(undefined);
  }, [onClear, onChange]);

  return (
    <Flex align="center" gap={4} className={wrapperClassName}>
      <div className="relative flex-1">
        <Space.Compact
          className={cx(
            'w-full',
            disabled ? styles.input_disabled_style : '', // 输入框disabled后，取消输入框背景色
          )}
        >
          <Input
            {...inputProps}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange?.(e.target.value)}
          />
          <Button
            color="default"
            variant="outlined"
            icon={<EllipsisOutlined />}
            style={{ background: 'rgba(0, 0, 0, 0.02)' }}
            className="border-l-transparent"
            onClick={onClick}
          />
        </Space.Compact>
        {disabled ? (
          <div
            className="absolute left-0 top-0 h-full w-full cursor-pointer"
            onClick={onClick}
          />
        ) : null}
      </div>
      {showClear ? (
        <Typography.Link onClick={handleClear}>清空</Typography.Link>
      ) : null}
    </Flex>
  );
};

export const useStyles = createStyles(({ css, prefixCls, token }) => {
  return {
    input_disabled_style: css`
      .${prefixCls}-input {
        background: none;
        color: ${token.colorText};
      }
    `,
  };
});
