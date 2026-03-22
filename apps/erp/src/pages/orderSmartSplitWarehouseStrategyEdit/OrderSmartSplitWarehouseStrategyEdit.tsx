import { useTabSearchParams } from '@/store/system';
import { SplitWarehouseStrategyForm } from '../orderSmartSplitWarehouseStrategyAdd/splitWarehouseStrategyForm/SplitWarehouseStrategyForm';

/**
 * @name 订单策略-编辑智能分仓策略
 */
const OrderSmartSplitWarehouseStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <SplitWarehouseStrategyForm type="edit" echoId={id} />;
};

export default OrderSmartSplitWarehouseStrategyEdit;
