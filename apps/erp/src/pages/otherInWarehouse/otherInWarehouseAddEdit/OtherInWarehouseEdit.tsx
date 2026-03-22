import { OtherInWarehouseInfo } from './OtherInWarehouseInfo';
import { useTabSearchParams } from '@/store/system';

/** 单据编辑*/
const OtherInWarehouseEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <OtherInWarehouseInfo type="edit" id={id} />;
};

export default OtherInWarehouseEdit;
