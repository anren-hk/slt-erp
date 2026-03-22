import { useTabSearchParams } from '@/store/system';
import { ProcurementReturnInfo } from './ProcurementReturnInfo';

/** 编辑采购退货单 */
const ProcurementReturnEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <ProcurementReturnInfo type="edit" id={id} />;
};

export default ProcurementReturnEdit;
