import { useTabSearchParams } from '@/store/system';
import { OrderSplitStrategyForm } from '../orderSplitStrategyAdd/orderSplitStrategyForm/OrderSplitStrategyForm';

/**
 * @name 订单策略-编辑拆单策略
 */
const OrderSplitStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <OrderSplitStrategyForm type="edit" echoId={id} />;
};

export default OrderSplitStrategyEdit;
