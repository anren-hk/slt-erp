import { type GetRowKey, type SelectValue } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { type RawValue } from '@slt/utils';
import { type ReactElement, type ReactNode } from 'react';
import type { CrossPageSelectTableProps } from '../crossPageSelectTable/types';
import { type BizTableProps, type TableSelectedData } from '../table/types';

export type SelectionModalProps<
  DataType extends CommonRecord,
  ParamsType extends CommonRecord,
> = {
  confirmLoading?: boolean;
  className?: string;
  title: string | undefined;
  trigger?: (onClick: () => void) => ReactElement;
  bizTable: BizTableProps<DataType, ParamsType>;
  panel: CrossPageSelectTableProps<DataType, ParamsType>['panel'];
  /** 额外插槽 */
  slots?: {
    top?: ReactNode;
  };
  onCancel?: () => void;
  /** 处理回显数据 */
  echoData?: () => Promise<Array<DataType>> | Array<DataType>;
  /** 自定义弹窗是否可关闭逻辑 */
  onModalCanClose?: (val?: CommonRecord[]) => boolean;
  /** 限制选择的商品个数和tips */
  limitSelectedProducts?: {
    num: number;
    message: (num: number) => string;
  };
  tableId: string;
  /**允许清空
   * @default false
   */
  allowClear?: boolean;
} & Omit<CrossPageSelectTableProps<DataType, ParamsType>, 'wrapperDomHeight'> &
  (SelectionModalCommonProps<DataType> | SelectionModalSelectProps);

/* 单独使用弹窗，直接返回所选DTO数组 */
export type SelectionModalCommonProps<DataType extends CommonRecord> = {
  valueType?: undefined;
  labelInValue?: undefined;
  fieldNames?: undefined;
  onOk: (newVal: Array<DataType>) => boolean | void | Promise<boolean | void>;
};

/* 作为Select的附属弹窗，需在内部处理Select需要的属性 */
export type SelectionModalSelectProps = {
  valueType: 'select';
  labelInValue?: boolean;
  fieldNames?: {
    label?: string;
    value?: RawValue;
  };
  /**  */
  onOk: (newVal: SelectValue | undefined) => void;
};

export type SelectionModalPanelConfig<DataType extends CommonRecord> = {
  /** 侧边栏标题 */
  title: string;
  /** 列表展示文字的字段名 */
  nameKey: string | GetRowKey<DataType>;
};

export type SelectionModalRef<DataType extends CommonRecord = CommonRecord> = {
  showModal: () => void;
  /**获取当前勾选 */
  getSelectedRows?: () => TableSelectedData<DataType> | undefined;
  /**设置勾选 */
  setSelectedRows?: (newVals: DataType[]) => void;
};
