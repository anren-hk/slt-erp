import { Tabs, type TabsProps } from '@slt/base-ui';
import { useStyles } from './styles';
import StrategyList from './strategyList';
import StrategyMonitor from './strategyMonitor';

const AfterSaleAuto = () => {
  const { styles, cx } = useStyles();

  const items: TabsProps['items'] = [
    {
      key: '1',
      label: '策略列表',
      children: <StrategyList />,
    },
    {
      key: '2',
      label: '策略监控',
      children: <StrategyMonitor />,
    },
  ];

  return (
    <Tabs className={cx(styles.afterSaleAuto, 'h-full w-full')} items={items} />
  );
};

export default AfterSaleAuto;
