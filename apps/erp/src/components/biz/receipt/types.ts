import type { ResultGoodsDTO } from '@slt/services';
import type { BillTypeEnum } from '@slt/utils';

export type CheckRecordDTO = {
  /**单据编号 */
  billNo: string;
  /**单据类型编号 */
  resourceType: BillTypeEnum;
};

export type NewErrorDataDTO = {
  errorMsg: string;
  goodsList: NewResultGoodsDTO[];
};

export type NewResultGoodsDTO = ResultGoodsDTO & {
  /**固定成本价 */
  handWriteCostPrice?: number;
};

export type ExpandTableCommonProps = {
  showIndex?: boolean;
  rowNoIdx?: number;
};
