import { useTabSearchParams } from '@/store/system';
import { InventoryGoodsPriceAdjustInfo } from './InventoryGoodsPriceAdjustInfo';

/** 商品调价单编辑*/
const InventoryGoodsPriceAdjustEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryGoodsPriceAdjustInfo type="edit" id={id} />;
};

export default InventoryGoodsPriceAdjustEdit;
