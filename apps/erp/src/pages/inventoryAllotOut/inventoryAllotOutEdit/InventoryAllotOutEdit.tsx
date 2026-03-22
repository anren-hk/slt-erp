import { useTabSearchParams } from '@/store/system';
import { InventoryAllotOutInfo } from './InventoryAllotOutInfo';

/** 报损单编辑 */
const InventoryAllotInEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryAllotOutInfo type="edit" id={id} />;
};

export default InventoryAllotInEdit;
