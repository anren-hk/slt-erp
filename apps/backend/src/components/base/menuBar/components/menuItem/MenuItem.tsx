import { MenuItemUI } from './MenuItem.ui';
import type { MenuItemProps } from './MenuItem.types';
import { useMenuItem } from './MenuItem.biz';

type Props = MenuItemProps;

export const MenuItem = (props: Props) => {
  const params = useMenuItem(props);

  return <MenuItemUI {...params} />;
};
