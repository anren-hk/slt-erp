import type { UploadFile } from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';

export interface TmallProductFormValues {
  needProduct: boolean;
  categoryList: { value: string; label: string }[];
  selectedProducts: TMProductByNameDTO[];
}

export interface TmallDarwinSkuFormValues {
  /**
   * 选择的产品
   */
  selectedProducts: TMProductByNameDTO[];
  /**
   * 已添加的产品规格
   */
  productSpec: ({
    uid: string;
    name: string;
    img?: UploadFile[];
  } & (
    | { isGroup: false; cspuId: string; cspuImg?: string }
    | {
        isGroup: true;
        skuCombineContent: {
          uid: string;
          cspu: {
            value: string;
            label: string;
          };
          size: number;
          cspuImg?: string;
        }[];
      }
  ))[];
}
