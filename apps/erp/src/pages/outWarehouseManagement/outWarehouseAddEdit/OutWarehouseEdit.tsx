import { useTabSearchParams } from '@/store/system';
import { OutWarehouseInfo } from './OutWarehouseInfo';

/**出库单编辑 */
const OutWarehouseEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <OutWarehouseInfo type="edit" id={id} />;
};

export default OutWarehouseEdit;
