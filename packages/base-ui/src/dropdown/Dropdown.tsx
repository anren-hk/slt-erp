import {
  Dropdown as AntdDropdown,
  type DropdownProps as AntdDropdownProps,
  type MenuProps as AntdMenuProps,
} from 'antd';
import type { DropdownButtonProps as AntdDropdownButtonProps } from 'antd/es/dropdown';
import type { ItemType } from 'antd/es/menu/interface';
import { useMemo } from 'react';
import { useAuthCheck } from '../hooks/useAuthProps';
import { Button } from '../button/Button';
export type DropdownMenuProps = Omit<AntdMenuProps, 'items'> & {
  items: (ItemType & { authId?: string })[];
};

export type DropdownProps = Omit<AntdDropdownProps, 'menu'> & {
  menu?: DropdownMenuProps;
  authId?: string;
};

const Dropdown = (props: DropdownProps) => {
  const { menu, authId, ...rest } = props;

  const { checkAuth } = useAuthCheck();

  const items = useMemo(() => {
    if (menu?.items) {
      return menu.items.filter((item) => {
        if (item?.authId) {
          return checkAuth(item.authId);
        }
        return true;
      });
    }
    return [];
  }, [checkAuth, menu?.items]);

  if (!items.length || (authId && !checkAuth(authId))) {
    return null;
  }

  return <AntdDropdown {...rest} menu={{ ...menu, items }} />;
};

export type DropdownButtonProps = Omit<AntdDropdownButtonProps, 'menu'> & {
  buttonAuthId?: string;
  menu?: DropdownMenuProps;
};

const DropdownButton = (props: DropdownButtonProps) => {
  const { menu, buttonAuthId, children, icon, ...rest } = props;

  const { checkAuth } = useAuthCheck();

  const buttonAuth = useMemo(() => {
    if (buttonAuthId) {
      return checkAuth(buttonAuthId);
    }
    return true;
  }, [buttonAuthId, checkAuth]);

  const authItems = useMemo(() => {
    if (menu?.items) {
      return menu.items.filter((item) => {
        if (item?.authId) {
          return checkAuth(item.authId);
        }
        return true;
      });
    }
    return [];
  }, [checkAuth, menu?.items]);

  const buttonNode = useMemo(() => {
    if (buttonAuth) {
      return children;
    }

    if (authItems.length) {
      if ('label' in authItems[0]) {
        return authItems[0].label;
      }
    }

    return null;
  }, [buttonAuth, children, authItems]);

  const items = useMemo(() => {
    if (buttonAuth) {
      return authItems;
    }

    return authItems.slice(1);
  }, [authItems, buttonAuth]);

  if (!buttonNode && !items.length) {
    return null;
  }

  if (buttonNode && !items.length) {
    return <Button {...rest}>{buttonNode}</Button>;
  }

  return (
    <AntdDropdown.Button {...rest} icon={icon} menu={{ ...menu, items }}>
      {buttonNode}
    </AntdDropdown.Button>
  );
};

Dropdown.Button = DropdownButton;

export { Dropdown };
