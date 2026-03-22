import { useTabSearch, useTabSearchParams } from '@/store/system';
import { InWarehouseInfo } from './InWarehouseInfo';

/**入库单详情 */
const InWarehouseDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  const { tabSearch = {} } = useTabSearch();
  const { sourceBillType } = tabSearch;

  return (
    <InWarehouseInfo type="detail" id={id} sourceBillType={sourceBillType} />
  );
};

export default InWarehouseDetail;
