import { useTabSearchParams } from '@/store/system';
import { InventoryReportOverflowInfo } from './InventoryReportOverflowInfo';

/** 报溢单详情 */
const InventoryReportOverflowDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryReportOverflowInfo type="detail" id={id} />;
};

export default InventoryReportOverflowDetail;
