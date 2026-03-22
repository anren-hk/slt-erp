import type {
  SaleOrderInspectMatchOrderDTO,
  SaleOrderInspectMatchOrderSkuListDTO,
} from '@slt/services';
import type { PromptToneEnum } from '@slt/utils';

export type InspectOrderDTO = SaleOrderInspectMatchOrderDTO;

export type ScanGoodsDTO = SaleOrderInspectMatchOrderSkuListDTO;

/** 验货提示音 */
export type PromptSoundsType = Record<PromptToneEnum, string | undefined>;

export type InspectGoodsFormValues = {
  autoDelivery?: boolean;
  logisticsNo?: string;
  skuCode?: string;
  promptTone?: PromptToneEnum;
};
