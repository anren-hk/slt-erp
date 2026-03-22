import { useTabSearchParams } from '@/store/system';
import { InventoryReportOverflowInfo } from './InventoryReportOverflowInfo';

/** 报溢单编辑 */
const InventoryReportOverflowEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryReportOverflowInfo type="edit" id={id} />;
};

export default InventoryReportOverflowEdit;
