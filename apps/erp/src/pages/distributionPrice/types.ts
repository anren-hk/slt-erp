import type { RefObject } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, CalculatePrice } from '@slt/biz-ui';
import type {
  BasicGoodsPageSkuDTO,
  BasicSpecialPriceListDTO,
} from '@slt/services';
import type React from 'react';

export enum UpdateType {
  DirectModify = 1,
  FormulaModify = 2,
}

export type ValuesType = {
  updateType: UpdateType;
  specialPrice?: number;
  discountPrice?: number;
  calculation: Required<CalculatePrice>;
};

export type BatchModifyPriceProps = {
  tableRef?: RefObject<BizTableRef<BasicSpecialPriceListDTO>>;
  renderTrigger?: (onClick: () => void) => React.ReactNode;
  record?: CommonRecord;
  onOk?: (values: ValuesType) => void;
  /** 场景类型，单行 | 批量 | 列批量修改 */
  sceneType: 'row' | 'batch' | 'colBatch';
};

export type AddSpecialPriceProps = {
  tableRef: RefObject<BizTableRef<BasicSpecialPriceListDTO>>;
  isEdit?: boolean;
  triggerRender: (showModal: () => void) => React.ReactNode;
  sceneType?: 'row' | 'batch';
  record?: CommonRecord;
};

export type FormValues = {
  [key in number]: {
    basicPrice?: number;
    percentage?: number;
    operator?: number;
    fixedValue?: number;
  };
};

export type GoodsSpecialPriceDTO = {
  /**特殊价 */
  specialPrice?: number;
  /**特殊折扣 */
  specialDiscount?: number;
  /**标识-当前数据是批量修改的数据 */
  batch?: boolean;
} & BasicGoodsPageSkuDTO;

export type AddSpecialPriceFormValues = {
  autoDistribution: boolean;
  distributionIds: number[];
  goodsList: GoodsSpecialPriceDTO[];
};
