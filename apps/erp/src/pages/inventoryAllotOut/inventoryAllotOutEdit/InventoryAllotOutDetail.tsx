import { useTabSearchParams } from '@/store/system';
import { InventoryAllotOutInfo } from './InventoryAllotOutInfo';

/** 报损单详情*/
const InventoryAllotInDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryAllotOutInfo type="detail" id={id} />;
};

export default InventoryAllotInDetail;
