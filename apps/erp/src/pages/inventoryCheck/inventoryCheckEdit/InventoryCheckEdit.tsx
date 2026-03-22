import { useTabSearchParams } from '@/store/system';
import { InventoryCheckInfo } from './InventoryCheckInfo';

/** 盘点编辑 */
const InventoryCheckEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryCheckInfo type="edit" id={id} />;
};

export default InventoryCheckEdit;
