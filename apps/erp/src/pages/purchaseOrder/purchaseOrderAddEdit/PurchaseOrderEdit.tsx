import { useTabSearchParams } from '@/store/system';
import { PurchaseOrderInfo } from './PurchaseOrderInfo';

/**采购订单编辑 */
const PurchaseOrderEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <PurchaseOrderInfo type="edit" id={id} />;
};

export default PurchaseOrderEdit;
