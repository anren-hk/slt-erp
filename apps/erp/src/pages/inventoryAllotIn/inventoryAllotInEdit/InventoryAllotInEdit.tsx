import { useTabSearchParams } from '@/store/system';
import { InventoryAllotInInfo } from './InventoryAllotInInfo';

/** 报损单编辑 */
const InventoryAllotInEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryAllotInInfo type="edit" id={id} />;
};

export default InventoryAllotInEdit;
