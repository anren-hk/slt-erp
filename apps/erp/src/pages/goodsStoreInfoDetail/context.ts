import type { PlatformRolloutRef } from '@/components/biz';
import type { DistributionDetailDTO, GoodsSpuVO } from '@slt/services';
import { createCtx } from '@slt/utils';

export interface GoodsStoreInfoContext {
  platformInfo?: DistributionDetailDTO;
  goodsInfo?: GoodsSpuVO;
  platformRolloutRef: React.RefObject<PlatformRolloutRef>;
  reload: () => void;
  reloadGoodsInfo: () => void;
}

const [useGoodsStoreInfoContext, GoodsStoreInfoContextProvider] =
  createCtx<GoodsStoreInfoContext>();

export { useGoodsStoreInfoContext, GoodsStoreInfoContextProvider };
