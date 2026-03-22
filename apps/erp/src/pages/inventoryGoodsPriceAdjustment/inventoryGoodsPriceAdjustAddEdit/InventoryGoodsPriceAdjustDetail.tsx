import { useTabSearchParams } from '@/store/system';
import { InventoryGoodsPriceAdjustInfo } from './InventoryGoodsPriceAdjustInfo';

/** 商品调价单详情*/
const InventoryGoodsPriceAdjustDetail = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <InventoryGoodsPriceAdjustInfo type="detail" id={id} />;
};

export default InventoryGoodsPriceAdjustDetail;
