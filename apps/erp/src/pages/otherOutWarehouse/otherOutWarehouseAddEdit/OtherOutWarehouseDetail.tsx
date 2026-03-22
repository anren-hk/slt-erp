import { OtherOutWarehouseInfo } from './OtherOutWarehouseInfo';
import { useTabSearchParams } from '@/store/system';

/** 单据详情*/
const OtherOutWarehouseDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <OtherOutWarehouseInfo type="detail" id={id} />;
};

export default OtherOutWarehouseDetail;
