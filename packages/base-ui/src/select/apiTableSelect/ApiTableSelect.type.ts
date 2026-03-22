import type { YTRequest } from '@slt/net';
import type {
  BaseSelectRef,
  IOption,
  SelectProps,
  TableProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ReactNode } from 'react';
import type { CommonSelectValue } from '@slt/utils';

export type IOptionValue = IOption['value'];

export type ApiTableSelectValueProps = {
  labelInValue?: boolean;
  mode?: 'multiple';
  value?: CommonSelectValue;
  onChange?: (value?: CommonSelectValue, record?: CommonRecord[]) => void;
};

export type RequestRefResetRequestType = {
  resetRequest: (params?: CommonRecord) => Promise<void>;
};

/** 下拉表格搜索框props */
export type ApiTableSelectProps = Partial<
  Omit<SelectProps, 'value' | 'onChange' | 'labelInValue' | 'mode'>
> & {
  /** 请求方法 */
  request: (params?: CommonRecord) => YTRequest<CommonRecord>;
  /** 响应数据处理 */
  beforeData?: (responseAllData: CommonRecord) => CommonRecord[];
  /**
   * 一般而言 request 是惰性的，params 修改会触发 request 的重新请求
   */
  params?: CommonRecord & { pageSize?: number; page?: number };
  /** 用于挂载resetRequest方法 */
  requestRef?: React.MutableRefObject<RequestRefResetRequestType | undefined>;
  /** 空数据的显示文案
   * @default 没有更多了
   */
  emptyText?: string;
  /** 是否手动执行
   * @default false
   */
  manual?: boolean;
  /** 下拉搜索表格配置 */
  selectTableProps: Partial<TableProps<CommonRecord>> & {
    /** 表格选择回显的字段 */
    selectField: string;
    /** 表格选择，输入框需要的字段值 */
    selectValueField: string;
    /** 处理选择的数据，没有selectValueField对应的值时，需要提供的自定义值。默认-1 */
    defaultSelectValue?: IOptionValue;
  };
  /** Antd Select选择器 Props */
  fieldProps?: SelectProps & React.RefAttributes<BaseSelectRef>;
  /** 搜索 key */
  searchKey?: string;
  /** 下拉框额外节点 */
  extraNode?: ReactNode;
  /**
   * 是否需要限制下拉table的最大宽度
   * @default true
   */
  needLimitWidth?: boolean;
  /**
   * 是否支持分页
   * @default true
   */
  hasPagination?: boolean;
  /** 已选择的数据（会被禁用） */
  selectedRowKeys?: (string | number)[];
  onDoubleClick?: () => void;
  /**
   * 更多图标点击事件
   * 可通过获取moreContent的ref来控制弹窗的显示
   */
  moreIconClick?: () => void;
  /** 更多图标点击，双击选择框需要展示的组件（最好是弹窗类型的组件） */
  moreContent?: (
    displayFunction: ApiTableSelectDisplayValue<CommonRecord>,
  ) => ReactNode | null | undefined | void;
  onChange?: (
    value?: CommonSelectValue,
    record?: CommonRecord[] | CommonRecord,
  ) => void;
} & ApiTableSelectValueProps;

/** 分页参数 */
export type ApiTableSelectPaginationParams = {
  pageSize: number;
  page: number;
} & CommonRecord;

/** 搜索框内容回显函数 */
export type ApiTableSelectDisplayValue<DTO> = (data: DTO[]) => void;
