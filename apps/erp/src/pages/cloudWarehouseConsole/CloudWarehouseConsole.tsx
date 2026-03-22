import { Tabs, type TabsProps } from '@slt/base-ui';
import { useStyles } from './styles';
import { CloudWarehouseContent } from './components/CloudWarehouseContent';
export default function CloudWarehouseConsole() {
  const { styles, cx } = useStyles();

  const items: TabsProps['items'] = [
    {
      key: '1',
      label: '我是货主',
      children: <CloudWarehouseContent type="wms" />,
    },
    {
      key: '2',
      label: '我是云仓',
      children: <CloudWarehouseContent type="oms" />,
    },
  ];

  return <Tabs className={cx(styles.cloudWarehouseConsole)} items={items} />;
}
