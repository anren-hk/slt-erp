import { useTabSearchParams } from '@/store/system';
import { PretreatmentStrategyForm } from '../orderPretreatmentStrategyAdd/pretreatmentStrategyForm/PretreatmentStrategyForm';

/**
 * @name 订单策略-编辑预处理策略
 */
const OrderPretreatmentStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <PretreatmentStrategyForm type="edit" echoId={id} />;
};

export default OrderPretreatmentStrategyEdit;
