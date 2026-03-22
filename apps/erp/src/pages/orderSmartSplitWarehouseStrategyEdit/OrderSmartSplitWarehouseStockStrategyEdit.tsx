import { useTabSearchParams } from '@/store/system';
import { SplitWarehouseStrategyForm } from '../orderSmartSplitWarehouseStrategyAdd/splitWarehouseStrategyForm/SplitWarehouseStrategyForm';

/**
 * @name 订单策略-编辑智能分仓(按库存)策略
 */
const OrderSmartSplitWarehouseStockStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return (
    <SplitWarehouseStrategyForm
      type="edit"
      echoId={id}
      inventoryIntelligenceWarehouseEnable
    />
  );
};

export default OrderSmartSplitWarehouseStockStrategyEdit;
