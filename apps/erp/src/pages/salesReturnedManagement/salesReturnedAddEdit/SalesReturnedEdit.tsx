import { useTabSearchParams } from '@/store/system';
import { SalesReturnedInfo } from './SalesReturnedInfo';

/**退货单编辑 */
const SalesReturnedInfoEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <SalesReturnedInfo type="edit" id={id} />;
};

export default SalesReturnedInfoEdit;
