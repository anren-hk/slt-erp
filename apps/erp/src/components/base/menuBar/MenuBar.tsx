import { MenuBarUI } from './MenuBar.ui';
import type { MenuBarProps } from './MenuBar.types';
import { useMenuBar } from './MenuBar.biz';

type Props = MenuBarProps;

export const MenuBar = (props: Props) => {
  const params = useMenuBar(props);

  return <MenuBarUI {...params} />;
};
