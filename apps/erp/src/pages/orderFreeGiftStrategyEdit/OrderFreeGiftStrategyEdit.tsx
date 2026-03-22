import { useTabSearchParams } from '@/store/system';
import { FreeGiftStrategyForm } from '../orderFreeGiftStrategyAdd/freeGiftStrategyForm/FreeGiftStrategyForm';

/**
 * @name 订单策略-编辑赠品策略
 */
const OrderFreeGiftStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <FreeGiftStrategyForm type="edit" echoId={id} />;
};

export default OrderFreeGiftStrategyEdit;
