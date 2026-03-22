import { useTabSearchParams } from '@/store/system';
import { SalesReturnedInfo } from './SalesReturnedInfo';

/**退货单详情 */
const SalesReturnedDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <SalesReturnedInfo type="detail" id={id} />;
};

export default SalesReturnedDetail;
