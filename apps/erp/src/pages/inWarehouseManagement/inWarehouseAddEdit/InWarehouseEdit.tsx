import { useTabSearchParams } from '@/store/system';
import { InWarehouseInfo } from './InWarehouseInfo';

/**入库单编辑 */
const InWarehouseEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InWarehouseInfo type="edit" id={id} />;
};

export default InWarehouseEdit;
