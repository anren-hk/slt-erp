import { SubMenuItemUI } from './SubMenuItem.ui';
import type { SubMenuItemProps } from './SubMenuItem.types';
import { useSubMenuItem } from './SubMenuItem.biz';

type Props = SubMenuItemProps;

export const SubMenuItem = (props: Props) => {
  const params = useSubMenuItem(props);

  return <SubMenuItemUI {...params} />;
};
