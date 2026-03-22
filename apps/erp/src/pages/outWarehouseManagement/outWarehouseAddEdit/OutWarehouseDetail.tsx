import { useTabSearchParams } from '@/store/system';
import { OutWarehouseInfo } from './OutWarehouseInfo';

/**出库单详情 */
const OutWarehouseDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <OutWarehouseInfo type="detail" id={id} />;
};

export default OutWarehouseDetail;
