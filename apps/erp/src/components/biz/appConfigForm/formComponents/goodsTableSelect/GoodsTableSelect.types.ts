import type { CommonRecord } from '@slt/base-utils';
import type { ApiTableSelectProps } from '@slt/base-ui';
import type { GoodsSkuDistributionType } from '@/components/biz';
import type { CommonSelectEnumString } from '@slt/utils';
import type { SelectionModal } from '@slt/biz-ui';

export type TableSelectFieldConf = Partial<
  Pick<
    ApiTableSelectProps['selectTableProps'],
    /** 选中商品传参时的取值字段 @default 'id' */
    | 'selectValueField'
    /** 选中商品回显展示的内容字段 @default 'goodsName' */
    | 'selectField'
  >
>;

export type GoodsTableSelectProps = Partial<ApiTableSelectProps> & {
  /**
   * 是否显示停用选择框
   * @default false
   */
  showDisabled?: boolean;
  /** 是否多选
   * @default true
   * @description 注意：当为false时，manual
   */
  multiple?: boolean;
  /**
   * @default false
   */
  labelInValue?: boolean;
  /** 允许展示的商品类型Tabs
   * @default []
   * @description 为[]或者数组长度=1时，不展示Tabs
   */
  acceptGoodsTabs?: GoodsSkuDistributionType[];
  /** 获取商品列表 额外参数 */
  extraQueryGoodsParams?: CommonRecord;
  /** 是否以商品spu维度查询数据
   * @default false
   */
  isSpuDimension?: boolean;
  /** 自定义选中商品的取值字段 */
  fieldNames?: {
    /** 内容展示字段
     * @default 'goodsName'
     */
    label?: string;
    /** 传参字段
     * @default 'id'
     */
    value?: string;
  };
  /** 已选择的数据（会被过滤） */
  selectedRowKeys?: string[];
  /** 用于需要自定义globalTableId的情况 */
  globalTableId?: string;
  selectionModalProps?: Partial<Parameters<typeof SelectionModal>[0]>;
  value?: CommonSelectEnumString | CommonSelectEnumString[];
  onChange?: (
    value?: CommonSelectEnumString | CommonSelectEnumString[],
    record?: CommonRecord[] | CommonRecord,
  ) => void;
};
