import type { ImportButtonProps } from '@slt/biz-ui';
import type { BillTypeEnum } from '@slt/utils';
import type { BasicGoodsPageSkuDTO } from '@slt/services';

export type ImportResultDTO = {
  resultVisible?: boolean;
  /**成功条数 */
  successNum: number;
  /**失败条数 */
  failNum: number;
  /**总条数 */
  totalNum: number;
  /**导入失败文件url */
  failFileUrl?: string;
};

export type ImportGoodsModalProps = {
  /**单据类型 */
  billType: BillTypeEnum;
  /**当前已选商品条数 */
  selectedNum: number;
  /**总最大条数*/
  maxNum?: number;
  /** 是否要判断管税状态，开启管税时采购开单、销售开单的导入链接与未开启时不一样
   * @default false
   */
  needCheckTax?: boolean;
  /**导入成功后的商品数据 */
  getImportGoodsList: (list: BasicGoodsPageSkuDTO[]) => void;
  beforeTrigger?: () => Promise<boolean> | boolean;
} & Omit<ImportButtonProps, 'businessType'>;

export type ImportResultModalProps = {
  importLoading?: boolean;
  /**导入结果信息 */
  importResult: ImportResultDTO;
  onClose: () => void;
};
