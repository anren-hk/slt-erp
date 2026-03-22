import { type PropsWithChildren } from 'react';
import type { ButtonProps, DropdownProps } from '@slt/base-ui';
import { Button, DownOutlined, Dropdown } from '@slt/base-ui';

export type DropdownButtonProps = PropsWithChildren<
  {
    buttonText?: string;
    buttonProps?: ButtonProps;
  } & DropdownProps
>;

export const DropdownButton = (props: DropdownButtonProps) => {
  const { children, buttonText, buttonProps, ...restProps } = props;
  return (
    <Dropdown {...restProps}>
      {buttonText ? (
        <Button
          icon={<DownOutlined />}
          iconPosition="end"
          {...buttonProps}
          onClick={(e) => e.preventDefault()}
        >
          {buttonText}
        </Button>
      ) : (
        children
      )}
    </Dropdown>
  );
};
