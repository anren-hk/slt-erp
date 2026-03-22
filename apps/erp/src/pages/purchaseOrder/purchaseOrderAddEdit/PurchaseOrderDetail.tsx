import { useTabSearchParams } from '@/store/system';
import { PurchaseOrderInfo } from './PurchaseOrderInfo';

/**采购订单详情 */
const PurchaseOrderDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <PurchaseOrderInfo type="detail" id={id} />;
};

export default PurchaseOrderDetail;
