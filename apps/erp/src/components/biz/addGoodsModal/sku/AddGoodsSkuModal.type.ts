import { type RowSelectionType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { type ReactElement } from 'react';
import type {
  SelectionModalCommonProps,
  SelectionModalSelectProps,
  BizTableProps,
} from '@slt/biz-ui';
import type { GoodsSkuDistributionType } from '../constants';

export type AddGoodsSkuModalProps = {
  /** 弹窗标题 */
  title: string;
  /** 表格id */
  tableId: string;
  /** 表格rowKey
   * @default 'id'
   */
  tableRowKey?: string;
  /**
   * 已选内容展示字段
   * @default 'goodsName'
   */
  panelNameKey?: string;
  /** 表格额外参数 */
  extraParams?: CommonRecord;
  /** 勾选类型: 单选/多选 */
  selectionType: RowSelectionType;
  /** 支持选择的分销类型 */
  distributionTypes?: Array<GoodsSkuDistributionType>;
  /** 初始类型 */
  initialDistributionType?: GoodsSkuDistributionType;
  /** 需要隐藏的Columns列的key */
  hideColumnKeys?: string[];
  /**勾选组合品时，是否需要带出子商品信息
   * @default false
   */
  needSubGoodsList?: boolean;
  /**点击行选中/取消选中*/
  checkOnRow?: boolean;
  /**允许清空
   * @default false
   */
  allowClear?: boolean;
  /**商品数量先关属性 */
  goodsNumAttr?: {
    /**显示数量输入框
     * @default false
     */
    showGoodsNumInput?: boolean;
    /**数量字段名
     * @default 'goodsNum'
     */
    goodsNumFieldName?: string;
    /**商品数量必填
     * @default true
     */
    goodsNumIsRequired?: boolean;
    /**数量自定义校验 */
    onGoodsNumValidate?: (list: BasicGoodsPageSkuDTO[]) => boolean;
  };
  /**
   * 页数改变，清空选中项
   * @default true
   */
  clearSelectedRowsWhenPageSizeChange?: boolean;
  /** 限制选择的商品个数和tips */
  limitSelectedProducts?: {
    num: number;
    message: (num: number) => string;
  };
  toolbar?: (values: {
    distributionType: GoodsSkuDistributionType;
  }) => BizTableProps<BasicGoodsPageSkuDTO, CommonRecord>['toolbar'];
  trigger: (onClick: () => void) => ReactElement;
  /** 处理回显数据 */
  echoData?: () =>
    | Promise<Array<BasicGoodsPageSkuDTO>>
    | Array<BasicGoodsPageSkuDTO>;
  onCancel?: () => void;
  /** 自定义选择商品弹窗是否可关闭逻辑 */
  onModalCanClose?: (val?: CommonRecord[]) => boolean;
  /***是否展示供应商搜索框
   * @default true
   */
  showSupplierSearchColumns?: boolean;
} & (
    | SelectionModalCommonProps<BasicGoodsPageSkuDTO>
    | SelectionModalSelectProps
  );
