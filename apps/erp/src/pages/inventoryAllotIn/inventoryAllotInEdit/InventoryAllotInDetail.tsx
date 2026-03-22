import { useTabSearchParams } from '@/store/system';
import { InventoryAllotInInfo } from './InventoryAllotInInfo';

/** 报损单详情*/
const InventoryAllotInDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryAllotInInfo type="detail" id={id} />;
};

export default InventoryAllotInDetail;
