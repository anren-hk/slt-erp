import { type RowSelectionType, type TableColumnType } from '@slt/base-ui';
import type {
  BmsMarketGoodsSpuBossSearchParams,
  MarketGoodsSpuBossVO,
} from '@slt/services';
import { type ReactElement } from 'react';
import type {
  SelectionModalCommonProps,
  SelectionModalProps,
} from '../../selectionModal/types';
import type { BizTableProps } from '../../table/types';
import type { QueryFormListItem } from '../../queryForm/QueryForm.types';

export type AddMarketGoodsModalProps = {
  /** 弹窗标题 */
  title: string;
  /** 表格id */
  tableId: string;
  /** 表格rowKey
   * @default 'id'
   */
  tableRowKey?: string;
  /** 表格额外参数 */
  extraParams?: Partial<BmsMarketGoodsSpuBossSearchParams>;
  /** 勾选类型: 单选/多选 */
  selectionType: RowSelectionType;
  toolbar?: BizTableProps<
    MarketGoodsSpuBossVO,
    BmsMarketGoodsSpuBossSearchParams
  >['toolbar'];
  trigger: (onClick: () => void) => ReactElement;
  /** 处理回显数据 */
  echoData?: SelectionModalProps<
    MarketGoodsSpuBossVO,
    BmsMarketGoodsSpuBossSearchParams
  >['echoData'];
  onOk: SelectionModalCommonProps<MarketGoodsSpuBossVO>['onOk'];
  onCancel?: () => void;
  /** 表格列表请求地址 */
  tableListRequestUrl?: string;
  /** 表格列 */
  tableColumn?: TableColumnType<MarketGoodsSpuBossVO>[];
  /** 表格搜索表单 */
  searchColumn?: QueryFormListItem[];
  /** 限制选择的商品个数和tips */
  limitSelectedProducts?: {
    num: number;
    message: (num: number) => string;
  };
};
