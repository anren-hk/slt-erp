import { useTabSearchParams } from '@/store/system';
import { ProcurementReturnInfo } from './ProcurementReturnInfo';

/** 采购退货单详情 */
const ProcurementReturnDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <ProcurementReturnInfo type="detail" id={id} />;
};

export default ProcurementReturnDetail;
