import type { ModalProps, TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { BillTypeEnum } from '@slt/utils';
import type { YTRequest } from '@slt/net';
import type { QueryFormListItem } from '@slt/biz-ui';

export interface OrderSelectGoods {
  id: string;
  [key: string]: any;
}

export type PickBillModalType = (typeof BillTypeEnum)[Extract<
  keyof typeof BillTypeEnum,
  '销售出库单' | '采购订单'
>];

export interface MainTableOptions {
  request?: (params?: Record<string, any>) => YTRequest<any>;
  /***rowkey TODO 可能暂时还有点问题 */
  rowKey?: string;
  /***额外请求参数 */
  extraParams?: Record<string, any>;
  /***是否展示 */
  show?: boolean;
  /***rowSelection */
  rowSelectionType?: 'checkbox' | 'radio';
  /***主表行 */
  columns?: TableColumnType<CommonRecord>[];
  /**搜索字段配置&初始化参数 */
  search?: {
    initialValues?: Record<string, any>;
    searchFromConfig?: QueryFormListItem[];
  };
  /***校验字段，校验选中的订单是否满足某些条件，不一致时候则会根据传递的label进行弹窗提示，多个则提示多行 */
  validationFields?: ValidationField[];

  /***校验不通过是否可以继续下去 */
  validateContinue?: boolean;
}

export interface BaseSubTableOptions {
  request?: (params?: Record<string, any>) => YTRequest<any>;
  extraParams?: Record<string, any>;
  show: boolean;
  rowSelectionType: 'checkbox' | 'radio';
  columns?: TableColumnType<SaleBillDetailDTO>[];
  defaultCheckedKeys?: string[];
  /***validationFields校验不通过是否可以继续下去 */
  validateContinue?: boolean;
}

export interface SubTableOptions extends Omit<BaseSubTableOptions, 'columns'> {
  getColumns: (
    expandColumn: TableColumnType<CommonRecord>,
  ) => TableColumnType<SaleBillDetailDTO>[];
  rowSelectionType: 'checkbox' | 'radio';
  show: boolean;
  defaultCheckedKeys?: string[];
  extraParams?: Record<string, any>;
}

export interface SearchParams {
  filedName: string;
  filedValue: string;
  disabled: boolean;
}

export interface ValidationField {
  /** 校验的字段名 */
  field: string;
  /** 字段中文名称 */
  label: string;
}

export interface ConfigMainTableOptions
  extends Omit<MainTableOptions, 'columns'> {
  getColumns: (
    expandColumn?: TableColumnType<CommonRecord>,
  ) => TableColumnType<CommonRecord>[];
}

export interface IProps extends Omit<ModalProps, 'onOk' | 'type'> {
  /**单据类型，
   * @default BillTypeEnum.销售出库单 */
  billType: BillTypeEnum;
  /**触发弹窗 */
  beforeTrigger?: () => Promise<boolean>;
  /***弹窗标题 */
  title?: string;
  /***选中的商品数据uid,只用传递商品的uid即可，
   * @description value主要是处理回显的，传递的值是商品的uid，会自动反选订单
   * @attention 注意这个uid是弹窗选中后生成的，所以商品只会加载一次不会重复加载。由于组合品可能涉及到形同id拍平展示可能有问题，所以需要传递商品的uid,选中后不要手动去生成uid了，不然回显有问题
   * **/
  value?: OrderSelectGoods[];
  /***选中商品回调 */
  onSelectedGoodsChange?: (
    goods: SaleBillDetailDTO[],
    selectBillRows?: CommonRecord[],
  ) => void;
  /**选中单据回调 */
  onSelectedBillsChange?: (bills: CommonRecord[]) => void;
  /***主表搜索参数，这个地方参数是传递给主表的订单参数的，
   * 比如销售出库单，需要传递店铺id，仓库id等，disabled为true则表示禁用这个搜索条件。
   * 如某些订单需要在仓库有值的时候就不允许选中其他仓库订单这个时候disabled为true */
  searchParams?: SearchParams[];
  /**已选数量 */
  selectedNum?: number;
  /**最大数量 */
  maxNum?: number;
}
