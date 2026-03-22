import type {
  BasicPlatformRolloutSupportTypesVO,
  QueryShopListDTO,
} from '@slt/services';
import { createCtx } from '@slt/utils';
import type { Dispatch, SetStateAction } from 'react';
import type {
  ConfirmUpdateProduct,
  EditPriceSource,
  UpdateRolloutRecordedList,
} from './types';

export type PlatformRolloutModalContext = {
  /** 已选商品 */
  targetIds: Array<string>;
  /** 可铺货商品 */
  validTargetIds: Array<string>;
  setValidTargetIds: Dispatch<SetStateAction<Array<string>>>;
  /** 支持的平台 */
  supportedPlatforms: Array<BasicPlatformRolloutSupportTypesVO> | undefined;
  /** 已选铺货平台 */
  selectedPlatform: BasicPlatformRolloutSupportTypesVO | undefined;
  setSelectedPlatform: Dispatch<
    SetStateAction<BasicPlatformRolloutSupportTypesVO | undefined>
  >;
  /** 已选铺货店铺 */
  selectedShops: Array<QueryShopListDTO>;
  setSelectedShops: Dispatch<SetStateAction<Array<QueryShopListDTO>>>;
  duplicateProductsValue: number | string;
  setDuplicateProductsValue: Dispatch<SetStateAction<number | string>>;
  isUpdateRollout: boolean;
  /**更新铺货时，选择的店铺商品 */
  confirmUpdateProduct: ConfirmUpdateProduct[];
  setConfirmUpdateProduct: Dispatch<SetStateAction<ConfirmUpdateProduct[]>>;

  /**除通用铺货资料，铺货提示框里不可铺货商品修改价格时保存的数据 */
  editPriceSource: EditPriceSource;
  setEditPriceSource: Dispatch<SetStateAction<EditPriceSource>>;

  /**更新铺货时，successList里recordedList(确认更新的店铺商品数据) */
  updateRolloutRecordedList: UpdateRolloutRecordedList[];
  setUpdateRolloutRecordedList: Dispatch<
    SetStateAction<UpdateRolloutRecordedList[]>
  >;
};

const [usePlatformRolloutModalContext, PlatformRolloutModalContextProvider] =
  createCtx<PlatformRolloutModalContext>();

export { PlatformRolloutModalContextProvider, usePlatformRolloutModalContext };
