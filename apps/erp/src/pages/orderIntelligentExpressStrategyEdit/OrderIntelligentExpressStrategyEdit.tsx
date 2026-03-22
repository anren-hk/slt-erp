import { useTabSearchParams } from '@/store/system';
import { IntelligentExpressStrategyForm } from '../orderIntelligentExpressStrategyAdd/intelligentExpressStrategyForm/IntelligentExpressStrategyForm';

/**
 * @name 订单策略-编辑智能快递策略
 */
const OrderIntelligentExpressStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <IntelligentExpressStrategyForm type="edit" echoId={id} />;
};

export default OrderIntelligentExpressStrategyEdit;
