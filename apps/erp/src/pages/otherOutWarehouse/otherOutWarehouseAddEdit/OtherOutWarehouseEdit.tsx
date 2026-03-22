import { OtherOutWarehouseInfo } from './OtherOutWarehouseInfo';
import { useTabSearchParams } from '@/store/system';

/** 单据编辑*/
const OtherOutWarehouseEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <OtherOutWarehouseInfo type="edit" id={id} />;
};

export default OtherOutWarehouseEdit;
