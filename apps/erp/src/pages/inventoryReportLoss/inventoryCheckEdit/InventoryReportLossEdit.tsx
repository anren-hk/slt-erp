import { useTabSearchParams } from '@/store/system';
import { InventoryReportLossInfo } from './InventoryReportLossInfo';

/** 报损单编辑 */
const InventoryReportLossEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryReportLossInfo type="edit" id={id} />;
};

export default InventoryReportLossEdit;
