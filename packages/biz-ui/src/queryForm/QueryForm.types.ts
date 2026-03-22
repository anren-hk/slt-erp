import type {
  ButtonProps,
  ConfigFormProps,
  FormItemConfigDTO,
  FormItemConfigType,
} from '@slt/base-ui';
import type { CommonRecord } from 'packages/base-utils/src';
import type { QueryFormAnchorPointProps } from './hooks/useQueryFormAnchorPoint';

export type QueryFormListItemType = FormItemConfigType | (string & {});

export type QueryFormSettingsConfig = {
  /**
   * 在设置弹窗中显示的名称
   * @description 优先级高于 formItemProps.label
   */
  label?: string;
  /**
   * 是否允许在设置中切换显隐
   * @default false
   * @description 如果 true，则 Switch 禁用，强制保持代码中定义的可见性
   */
  disabled?: boolean;
  /***是否直接过滤不参与排序
   * @default false
   * @description 如果为true则该项不参与查询配置，false则相反
   */
  ignore?: boolean;
  /**
   * 显式指定当该项隐藏时，需要重置的 Form 字段名列表
   * @description 支持字符串、数字或数组路径（NamePath），用于解决自定义组件、多字段组件（如起止时间）无法自动识别重置目标的问题
   */
  groupFields?: (string | number | (string | number)[])[];
};

export type QueryFormListItem = Omit<FormItemConfigDTO, 'type'> & {
  type?: QueryFormListItemType;
  /**
   * 查询条件自定义设置相关的配置
   * @description 仅在 QueryFormSettings 开启且传入 tableId 时生效
   */
  settingsConfig?: QueryFormSettingsConfig;
};

export type QueryFormProps = Omit<ConfigFormProps, 'isShowAll' | 'list'> & {
  /** 是否表格独占整个页面 */
  isTableFullScreen: boolean;
  /** 表单项配置内容 */
  list: QueryFormListItem[];
  /** 默认展开
   * @default false
   */
  defaultExpand?: boolean;
  /** 查询 */
  onQuery?: () => void;
  /** 重置 */
  onReset?: () => void;
  /** 展开收起查询表单的回调函数 */
  onExpand?: (expand: boolean) => void;
  /** 重置按钮props */
  resetButtonProps?: ButtonProps & { preventDefault?: boolean };
  /** 查询按钮props */
  queryButtonProps?: ButtonProps & { preventDefault?: boolean };
  /** 是否显示 展开收起按钮 默认为true */
  showExpandAction?: boolean;
  /** 查询项布局
   * @default horizontal
   */
  layout?: 'horizontal' | 'vertical';
  /**
   * 表格唯一标识
   * @description 传入此 ID 即自动开启“查询条件自定义设置”功能
   */
  tableId?: string;
  /**
   * 是否启用查询条件配置功能
   * @default false
   * @description 需要同时传入 tableId 才能生效
   */
  enableQuerySettings?: boolean;
  /** 是否为Table配置的查询表单
   * @default false
   */
  isInTable?: boolean;
  extraNode?: React.ReactNode;
  /**表单初始值 */
  initialValues?: CommonRecord;
} & Pick<QueryFormAnchorPointProps, 'formAnchorPointConfig'>;

/** 查询组件ref */
export type QueryFormRef = {
  changeExpand: (isExpand: boolean) => void;
};

export type FormItemInfoListDTO = {
  /**表单项label */
  label: string;
  /**表单项name */
  name: string;
  /**表单项是否有值 */
  isEmpty: boolean;
};
