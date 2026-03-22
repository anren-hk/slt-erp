import { OtherInWarehouseInfo } from './OtherInWarehouseInfo';
import { useTabSearchParams } from '@/store/system';

/** 单据详情*/
const OtherInWarehouseDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <OtherInWarehouseInfo type="detail" id={id} />;
};

export default OtherInWarehouseDetail;
