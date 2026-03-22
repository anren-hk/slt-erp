import type { SortOrder } from '@slt/utils';

export type SortQueryRef = {
  /** 重置选项 */
  reset: () => void;
};

export type SortQueryProps = {
  options: Array<SortQueryOptionConfig>;
  className?: string;
  /** 默认选中的选项 */
  defaultActive?: SortQueryValue;
  /** 接口请求中或列表加载中 */
  isLoading?: boolean;
  /** 首个选项（默认为`default`） */
  firstOption?:
    | false // 不展示首个选项
    | 'default' // 仅展示综合排序按扭
    | SortQuerySelectProps; // 展示为下拉选项
  /** 默认选项的文字（不传则为“综合排序”） */
  defaultOptionText?: string;
  onChange: (value: SortQueryValue) => void;
};

export type SortQueryOptionConfig = {
  type: SortQueryOptionType;
  text: string;
  /** 排序字段 */
  field: string;
};

/** 选项按钮类型 */
export type SortQueryOptionType =
  /** 单击 */
  | 'once'
  /** 高低切换 */
  | 'switch';

/** 当前排序值 */
export type SortQueryValue = {
  /** 若为 "-" ，则说明切换到了“综合排序” */
  field: string;
  /** 顺序（单击类型无此字段） */
  order?: SortOrder;
};

export type SortQuerySelectProps = {
  /** 下拉菜单内是否展示默认按扭（默认为true） */
  showDefault?: boolean;
  /** 收起的低频选项 */
  subOptions: Array<SortQueryOptionConfig>;
  /** 点击展开 or 鼠标移入展开（默认`click`） */
  trigger?: 'click' | 'hover';
};
