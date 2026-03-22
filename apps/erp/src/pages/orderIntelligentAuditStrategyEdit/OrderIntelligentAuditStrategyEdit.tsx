import { useTabSearchParams } from '@/store/system';
import { IntelligentAuditStrategyForm } from '../orderIntelligentAuditStrategyAdd/intelligentAuditStrategyForm/IntelligentAuditStrategyForm';

/**
 * @name 订单策略-智能审核策略编辑
 */
const OrderIntelligentAuditStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <IntelligentAuditStrategyForm type="edit" echoId={id} />;
};

export default OrderIntelligentAuditStrategyEdit;
