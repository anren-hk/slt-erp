import { useTabSearchParams } from '@/store/system';
import { InventoryCheckInfo } from './InventoryCheckInfo';

/** 盘点详情 */
const InventoryCheckDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryCheckInfo type="detail" id={id} />;
};

export default InventoryCheckDetail;
