import type { FormulaTypeEnum } from './constants';

export type FormValues = {
  /**公式名称 */
  formulaName: string;
  /**公式录入类型 */
  formulaType: FormulaTypeEnum;
  /**选择商品录入数据 */
  formulaGoodsList?: FormulaGroupListDTO[];
  /**手工录入数据 */
  formulaGoodsStr?: string;
};

export type FormulaGoodsItemDTO = {
  /**商品id */
  key?: string;
  /**商品编码 */
  code?: string;
  /**商品id */
  skuId?: string;
  /**商品编码 */
  skuCode?: string;
  /**商品数量 */
  goodsNum: number;
};

export type FormulaGroupListDTO = {
  /**原商品 */
  originalGoods: FormulaGoodsItemDTO[];
  /**替换商品 */
  replaceGoods: FormulaGoodsItemDTO[];
};

export type FormulaInfoDTO = {
  /**公式唯一标识 */
  key: string;
  /**公式名称 */
  formulaName: string;
  /**公式类型 */
  source: FormulaTypeEnum;
  /**选择商品录入数据 */
  detailList: FormulaGroupListDTO[];
  /**手工录入数据 */
  formulaList: string[];
};

export type GoodsReplaceFormulaModalProps = {
  reload: () => void;
  formulaInfo?: FormulaInfoDTO;
};

export type FormulaGroupListProps = {
  /**公式商品列表 */
  formulaGroupList: FormulaGroupListDTO[];
  /**添加公式 */
  onAddFormula: () => void;
  /**删除公式 */
  onDelFormula: (idx: number) => void;
  /**编辑公式 */
  onUpdateFormula: (
    idx: number,
    type: 'originalGoods' | 'replaceGoods',
    value?: FormulaGoodsItemDTO[],
  ) => void;
};
