import { useTabSearchParams } from '@/store/system';
import { InventoryReportLossInfo } from './InventoryReportLossInfo';

/** 报损单详情*/
const InventoryReportLossDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryReportLossInfo type="detail" id={id} />;
};

export default InventoryReportLossDetail;
