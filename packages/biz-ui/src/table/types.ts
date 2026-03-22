import type {
  ConfigFormProps,
  EditableTableColumnType,
  FormInstance,
  FormProps,
  NewFormInstance,
  SplitterProps,
  TableProps,
  TreeProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type { TableSortParams } from '@slt/utils';
import type {
  CommonTableResultVO,
  ToastVO,
  BossTaskExportParams,
} from '@slt/services';
import type React from 'react';
import type { RefObject } from 'react';
import type { QueryFormProps } from '../queryForm/QueryForm.types';
import type { ExportConfigApi } from './components/exportButton/ExportTask';
import type { MenuProps } from '@slt/base-ui';
import type { QuerySchemeModule } from '../queryScheme/constants';
import type { SplitPaneProps } from 'react-split-pane';

/**
 * 请求配置
 */
export type TableRequestConfig<
  DataSource extends CommonRecord,
  RequestParams extends CommonRecord = CommonRecord,
> = {
  /** 请求地址 */
  api:
    | ((data?: RequestParams) => YTRequest<DataSource>)
    | YTRequest<DataSource>;
  /** 请求方法 */
  method?: 'GET' | 'POST';
  /** 请求 project */
  project?: string;
  /** 额外参数 */
  extraParams?: Partial<RequestParams>;
  /**
   * 是否需要显示批量查询反馈弹窗
   * NOTICE: 暂时使用此参数控制批量查询反馈弹窗的显示
   */
  needHandleBatchQuery?: boolean;
  /** 批量查询返回toastVOList的字段配置，用于展示失败数据字段及对应值 */
  batchQueryFieldsConfig?: { label: string; fieldName: string }[];
  /** 数据处理 */
  beforeData?: {
    /** 请求前，需要处理labelInValue情况的属性 */
    beforeLabelInValueKeys?: string[];
    /** 请求前，对查询参数进行处理 */
    beforeSearchData?: (data: RequestParams) => RequestParams;
    /**
     * 请求后，对返回数据进行处理
     * @param data 数据
     * @param responseAllData 完整的响应数据
     */
    beforeListData?: (
      data: DataSource[],
      pageVO: CommonTableResultVO<DataSource>,
      responseAllData:
        | CommonTableResultVO<DataSource>
        | {
            pageVO: CommonTableResultVO<DataSource>;
            toastVOList?: ToastVO[];
          },
    ) => DataSource[];
  };
  /**
   * 提供给useTableRequest，处理表格数据层级过深的情况
   * @param data 请求返回的数据(res.data)
   * @return DataSource 返回包含list、pageSize、total等table所需的数据
   */
  transformTableData?: (data: CommonRecord) => DataSource;
  /** 请求之前，可以设置loading之类的 */
  onBeforeRequest?: (params: RequestParams) => void;
  /** 请求finally后触发 */
  onRequestFinally?: () => void;
};

export type InternalRowSelection<RecordType> =
  TableProps<RecordType>['rowSelection'] & {
    showSelectedCount?: boolean | number;
  };

/***
 * @description bizTable支持行编辑table级props
 */
export type BizTableRowEditConfig<DTO extends CommonRecord> = {
  /***
   * @props 是否开启行编辑总开关，控制bizTable是否开启行编辑
   * @default  false
   */
  enabled?: boolean;
  /***
   * @props 编辑单行提交保存
   * @description: 单行编辑返回true则更新单行否则则不更新，如果返回的是Partial<DTO>则属于指定更新某些字段
   */
  submit?: (
    change: Partial<DTO>,
    record: DTO,
    dataSource?: DTO[],
  ) => Promise<
    | boolean
    | Partial<DTO>
    | Array<{
        key: string;
        update: Partial<DTO>;
      }>
  >;
  /**
   * @props 触发编辑的方式
   * @description 行编辑触发方式，默认为单击触发。预留的一个方式如果后续需要其他触发可扩展，如手动触发等情况
   * @
   */
  trigger?: 'rowclick' | 'explicit';
  /**
   * @props 行编辑权限开关，控制单行是否可编辑
   * @description 是否开启当前行的编辑
   * @default true
   */
  isRowEditable?: (record: DTO) => boolean;
  /**
   * @props 不可编辑原因，
   * @description 该props作为后续如果需要对于改行不能编辑的提示作用,目前暂时应该用不上
   */
  getRowEditReason?: (record: DTO) => Promise<string>;
};

/***
 * @description bizTable支持编辑后的columns类型声明
 */
export type BizTableColumnType<DTO extends CommonRecord> = Omit<
  TableProps<DTO>['columns'][number],
  'key'
> &
  Omit<EditableTableColumnType<DTO>, 'editable' | 'render'> & {
    /** column 唯一标识 */
    key: string;
    /** 是否可编辑（支持静态配置和动态控制） */
    editable?: boolean | ((record: DTO) => boolean);
    /** 返回不可编辑的原因 */
    getEditReason?: (record: DTO) => string;
    /** 字段变更时的联动处理，返回需要同步更新的其他字段值 */
    onCellEditorChange?: (
      value: any,
      record: DTO,
      form: FormInstance<any>,
    ) => Partial<DTO>;
  };

export type InternalTableProps<
  DTO extends CommonRecord,
  RequestParams extends CommonRecord,
> = {
  /** 全局共享tableId */
  globalTableId?: string;
  tableWrapperClassName?: string;
  /** Search + Table 的wrapper样式 */
  className?: string;
  search:
    | (Omit<FormProps, 'onReset' | 'form'> & {
        searchColumns: QueryFormProps['list'];
        defaultExpand?: QueryFormProps['defaultExpand'];
        proportion?: ConfigFormProps['proportion'];
        form?: NewFormInstance<RequestParams>;
        onQuery?: QueryFormProps['onQuery'];
        onReset?: QueryFormProps['onReset'];
        beforeTriggerQuery?: (cb: () => void) => void;
        /**
         * 是否启用查询条件配置功能
         * @default false
         */
        enableQuerySettings?: boolean;
        /**是否支持查询表单锚点
         * @default false
         */
        enableFormAnchorPoint?: boolean;
        /**查询方案配置 */
        querySchemeConfig?: {
          type: QuerySchemeModule;
        };
        /**查询按钮是否需要展示loading状态
         * @default false
         */
        showQueryBtnLoading?: boolean;
      } & Pick<QueryFormProps, 'layout'>)
    | false;
  /**
   * 额外的查询条件
   * 比如有左侧树的时候
   */
  extraQuery?: CommonRecord;
  showRowIndex?: boolean;
  /**
   * 自定义序号列展示
   * @param value 根据接口请求设置的rowIndex序号
   */
  renderIndex?: (
    value: number | undefined,
    record: DTO,
    index: number,
  ) => React.ReactNode;
  /**
   * 目前表格会强制撑满，对于父级没有固定高度时在 Safari 会无法撑开
   */
  offAdaptiveHeight?: boolean;
  /**
   * 是否表格独占整个页面
   * @default true
   */
  isTableFullScreen?: boolean;
  requestConfig: TableRequestConfig<DTO, RequestParams> | false;
  bottomView?:
    | React.ReactNode
    | {
        /**是否显示bottomView区域
         * 如果需要动态控制bottomView是否显示，用showBottomView属性控制，不要直接通过bottomView控制会导致重渲耗时
         */
        showBottomView: boolean;
        bottomViewNode: React.ReactNode;
      };
  /***行编辑配置 */
  rowEditConfig?: BizTableRowEditConfig<DTO>;
  table: Omit<TableProps<DTO>, 'columns'> & {
    tableRef?: RefObject<BizTableRef<DTO>>;
    rowSelection?: InternalRowSelection<DTO> | false;
    /** table外层包裹样式 */
    wrapperClassName?: string;
    /** 外部需要减去的额外元素高度，以正确计算table的scrollY */
    extraScrollY?: number;
    columns: BizTableColumnType<DTO>[];
  };
  toolbar?: {
    left?: React.ReactNode;
    right?: React.ReactNode;
    top?: React.ReactNode;
  };
  /** 合计行数据请求地址，该参数需要配合summaryData使用 */
  summaryApi?:
    | ((data?: RequestParams) => YTRequest<CommonRecord>)
    | YTRequest<CommonRecord>;
  /** 合计行请求的额外参数 */
  summaryExtraParams?: CommonRecord;
  /**
   * 表格合计行所需数据格式，支持传入数据和自动计算数据
   * 传入数据:值为对象，对象的key为table需要合计的列所对应的column.key
   * 自动计算数据:值为SummaryColumnFields对象数组
   */
  summaryData?: CommonRecord | SummaryColumnFields[];
  /** 是否需要手动触发首次请求 */
  manualRequest?: boolean;
  /** 请求的时候（查询/重置）是否清空选择（默认为false） */
  clearSelectedOnQuery?: boolean;
  /** page栏额外总计内容 */
  renderTotalExtraNode?: (selectedRows?: DTO[]) => React.ReactNode;
  /**是否展示重置按钮（点击重置清空选择） */
  clearSelectedOnReset?: boolean;
  /**导出按钮配置 */
  exportConfig?: ExportConfigApi;
  /**展开按钮配置 */
  expandButtonConfig?: {
    // 是否展示
    isShow: boolean;
    // 点击事件
    showOnclick: () => void;
    // 展示文案
    text: string;
    // 清空重置展示按钮重新显示
    clearOnClick: () => void;
  };
  /** 列表上下分隔面板props */
  splitterProps?: SplitterProps;
  /** 上层处理切换页码后的回调 */
  onPageSizeChange?: () => void;
  /** 行右键菜单配置 */
  rowContextMenu?: (record: DTO) => MenuProps['items'];
  verticalSplitPaneConfig?: SplitPaneProps;
};

export type BizTableProps<
  DTO extends CommonRecord,
  RequestParams extends CommonRecord,
> = {
  treeProps?: TreeProps;
  /** 是否表格独占整个页面 */
  isTableFullScreen?: boolean;
} & InternalTableProps<DTO, RequestParams>;

export type TableSelectedData<DTO> = {
  selectedRowKeys: string[];
  selectedRows: DTO[];
};

export type PageInfo = {
  current: number;
  pageSize: number;
};

export type BizTableRef<DTO extends CommonRecord> = {
  reload: (resetPageIndex?: boolean) => void;
  silentReload: () => void;
  reset: () => void;
  query: (params: CommonRecord) => void;
  resetSort: () => void;
  getSelectedRows: () => TableSelectedData<DTO>;
  setSelectedRows: (rows: DTO[]) => void;
  getDataSource: () => DTO[];
  getRequestParams: () => CommonRecord;
  getSortParams: () => TableSortParams | undefined;
  setPageInfo: (newPageInfo: Partial<PageInfo>) => void;
  getPageInfo: () => PageInfo & { total: number };
  //重置可编辑行为原始状态
  resetRowEditState: () => void;
  //
  getExportColumnsParams: (params: {
    /** 主表table id */
    tableId?: string;
    /** 主表table columns */
    columns?: BizTableColumnType<DTO>[];
    /** 关联表参数id、columns */
    relatedTable?: ExportConfigApi['relatedTable'];
  }) => Pick<BossTaskExportParams, 'userExportConfigs' | 'detailExportConfigs'>;
};

/** 需要合计的列配置对象 */
export type SummaryColumnFields = {
  /** 字段名 */
  key: string;
  /** 需要的小数位数，不传默认不保留小数(即为0) */
  needDecimals?: number;
  /** 是否需要成本权限控制 */
  costVisible?: boolean;
};
