import type { CommonRecord } from '@slt/base-utils';
import type { SummaryColumnFields } from '@slt/biz-ui';
import type { TableSortParams } from '@slt/utils';
import type { TableProps as AntdTableProps, TooltipProps } from 'antd';
import type { AnyObject } from 'antd/es/_util/type';
import type { ColumnType } from 'antd/es/table/interface';
import type { RefAttributes } from 'react';
import type { RcTableReference } from '../types/rcTypes';
import type { ColumnWidthType } from './utils/columnWidth';
import type { ColumnSettingConfig } from './components/columnsSetting/type';

export type TableProps<RecordType> = RefAttributes<RcTableReference> &
  Omit<AntdTableProps<RecordType>, 'columns' | 'summary'> & {
    /**
     * 表格唯一标识（pageId+时间戳）
     */
    id: string;
    /**
     * 是否可调整列宽
     * @default true
     */
    resizableHeader?: boolean;
    /**
     * 开启表格列设置
     * @description 开启后，表格序号列会显示列设置按钮
     * @default true
     */
    columnsSetting?:
      | boolean
      | {
          /**
           * 列设置中自定义底部左侧渲染
           */
          footerLeftRender?: (
            columns: { key: string; title: string }[],
          ) => React.ReactNode;
          /**
           * 列设置保存后的回调
           */
          onSave?: () => void;
        };
    /**
     * 表格列配置
     */
    columns: TableColumnType<RecordType>[];
    /**
     * false可以关闭此功能 table值为空时默认展示字符串
     * @default ['', null, undefined]
     */
    columnEmptyText?: string[] | false;
    showBorder?: boolean;
    /** 合计行 */
    summary?: AntdTableProps<RecordType>['summary'] | TableSummaryParams;
    /**行点击样式-用于上下表结构默认选中第一行场景
     * @default false
     */
    autoRowClickStyle?: boolean;
    /**
     * 是否需要行点击样式
     * @default true
     */
    needRowClickStyle?: boolean;
    /** 排序参数 */
    sortParams?: TableSortParams;
    /** 额外的滚动区域 */
    extraScrollY?: number;
    /** 未设置 scroll.y 时，自动计算
     * @default false
     */
    autoScrollY?: boolean;
    batchCopyTooltip?: string;
    /** 列表排序 */
    onTableSort?: (params?: TableSortParams['order']) => void;
  };

export type TableSummaryParams = {
  summaryData: CommonRecord | SummaryColumnFields[];
  hasRowSelection?: boolean;
};

export type TableColumnType<RecordType> = Omit<
  ColumnType<RecordType>,
  'key' | 'width' | 'title'
> & {
  /**
   * column 唯一标识
   * @description 如果未设置 dataIndex，则会自动将 key 作为 dataIndex
   */
  key: string;
  /**
   * 表格标题
   * @description 限制标题必须使用 string 类型，如果需要自定义表头，请配合 titleRender 使用
   */
  title?: string;
  /**
   * 标题渲染
   * @description 处理需要自定义表头的场景
   */
  titleRender?: (title: string) => React.ReactNode;
  /**
   * 是否显示列
   * @description 如果设置为 false，则列不会显示在表格中，但是可在列设置中打开或关闭
   * @default true
   */
  visible?: boolean;
  /**
   * 列宽
   * - 枚举 `ColumnWidth` 参考 `baseComponents/src/table/utils/columnWidth.ts`
   * - 未设置时，默认使用 `ColumnWidth.Common` 表格公共列宽 100px
   * @default ColumnWidth.Common
   */
  width?: ColumnWidthType;
  /**批量复制整列
   * @default false
   */
  batchCopy?: boolean;
  /** 行复制 */
  rowCopy?: boolean;
  /**字段说明信息 */
  tooltips?: string | TooltipProps;
  // ==================== 导出相关 start ====================
  /**
   * 配置是否导出
   * @default true
   * 有不需要导出的列，配置needExport: false
   */
  needExport?: boolean;
  /**
   * 导出字段名
   * 区别于列表显示的字段名时，传此字段用作到处字段
   */
  exportKey?: string;
  /**
   * 导出拆分的字段名
   * 有的场景下，列表显示的字段是几个字段聚合的，而到处时需要拆开
   */
  exportSplittedKeys?: { title: string; dataIndex: string }[];
  // ==================== 导出相关 end ====================
  /**
   * 配置是否支持列设置(修改名称，拖动顺序，冻结等)
   * @default true
   */
  needColumnSetting?: boolean;
  /** 支持排序
   * @default false
   */
  summaryKeyJoin?: boolean;
  sort?: boolean | { fieldName: string };
  children?: TableColumnType<RecordType>[];
  columnSettingConfig?: ColumnSettingConfig;
};

export type { AnyObject };
