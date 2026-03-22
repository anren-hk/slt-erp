import { SplitWarehouseStrategyForm } from './splitWarehouseStrategyForm/SplitWarehouseStrategyForm';

/**
 * @name 订单策略-新增智能分仓(按库存)策略
 */
const OrderSmartSplitWarehouseStockStrategyAdd = () => {
  return (
    <SplitWarehouseStrategyForm
      type="add"
      inventoryIntelligenceWarehouseEnable
    />
  );
};

export default OrderSmartSplitWarehouseStockStrategyAdd;
