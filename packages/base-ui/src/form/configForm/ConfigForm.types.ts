import type { CommonRecord } from '@slt/base-utils';
import type { ColProps, FormItemProps, InputNumberProps } from 'antd';
import type { ReactNode } from 'react';
import type { NamePath, StoreValue } from 'antd/lib/form/interface';

/** 数字输入框常用类型props配置 */
export type InputNumberConfigDTO = {
  price: Pick<InputNumberProps, 'precision' | 'step'>;
  unitPrice: Pick<InputNumberProps, 'precision' | 'step'>;
  discount: Pick<InputNumberProps, 'precision' | 'step' | 'max' | 'min'>;
  weight: Pick<InputNumberProps, 'precision' | 'step'>;
  int: Pick<InputNumberProps, 'precision' | 'step'>;
  milliGramWeight: Pick<InputNumberProps, 'precision' | 'step'>;
  fourDecimalsWeight: Pick<InputNumberProps, 'precision' | 'step'>;
  taxRate: Pick<InputNumberProps, 'precision' | 'step' | 'max' | 'min'>;
};

/**
 * @name 所有可配置表单项的type
 * @description 数字输入框指定类型去掉inputNumber开头后字段内容应同InputNumberConfigDTO
 */
export type FormItemConfigType =
  | 'plainText'
  | 'input'
  | 'specialCountsInput'
  | 'textarea'
  | 'select'
  | 'localSearchSelect'
  | 'apiSelect'
  | 'inputNumber'
  | 'inputNumberPrice'
  | 'inputNumberUnitPrice'
  | 'inputNumberWeight'
  | 'inputNumberInt'
  | 'rangeInputNumber'
  | 'radio'
  | 'checkbox'
  | 'checkboxGroup'
  | 'switch'
  | 'rate'
  | 'cascader'
  | 'datePicker'
  | 'rangePicker'
  | 'mediaUpload'
  | 'fileUpload'
  | 'attachmentUpload'
  | 'singleImageUpload'
  | 'smallImageUpload'
  | 'apiTableSelect'
  | 'lifespanRangePicker'
  | 'segmented'
  | 'editor'
  | 'batchInput'
  | 'collection'
  | 'quickRangePicker';

export type BasicFormItemConfigType = Exclude<FormItemConfigType, 'collection'>;

export type ShowConditionType =
  | {
    /** 当前表单项展示时需获取并进行对比的表单项名 */
    fieldKey: string | string[];
    /** 当前表单项展示时需获取并进行对比的表单项值 */
    fieldValue: string[] | number[] | boolean[];
  }
  | {
    /** 主要为了让 shouldUpdate 生效 */
    fieldKey: string | string[];
    /** 当前表单项通过自定义判断方法来确定是否展示 */
    isSameValue: (getFieldValue: (name: NamePath) => StoreValue) => boolean;
  };

export type ItemUpdateConfig = {
  /**
   * 当前字段自定义更新逻辑时依赖的字段名, 当存在多个依赖条件时 (showCondition.length > 1), 最好不传shouldUpdateKey字段, 否则会出现多个依赖项控制显隐不生效的问题
   */
  shouldUpdateKey?: string;
  /**
   * 当前字段展示时的条件，
   * 注意：
   * 1. 进行对比的表单项值fieldValue需传数组类型
   * @example 当前表单项c 依赖 表单项a和表单项b --> 当a值为1且b值为true时展示表单项c：
   * showCondition: [ { fieldKey: 'a', fieldValue: [1] }, { fieldKey: 'b', fieldValue: [true] } ]
   */
  showCondition?: ShowConditionType[];
  /** 对比依赖字段值时是否将依赖字段值强制转为字符串 */
  forceToString?: boolean;
} & Pick<FormItemProps, 'shouldUpdate'>;

export type FormItemConfigDTO = {
  key?: string;
  /** 表单项类型 */
  type?: FormItemConfigType | string;
  /** col布局相关props */
  colProps?: ColProps;
  formItemProps?: Omit<FormItemProps, 'shouldUpdate'>;
  /** 透传给表单项的props */
  fieldProps?: CommonRecord & {
    /**collection组件布局方式
     * @default horizontal
     */
    layout?: 'horizontal' | 'vertical';
    /**collection组件切换选项时是否将上一次的值保留为初始值
     * @default false
     */
    isRetainLastValue?: boolean;
  };
  /** 自定义表单项更新或显隐的配置 */
  itemUpdateConfig?: ItemUpdateConfig;
  /** 是否需要组件内部使用Form.Item包裹内容, 默认true, 处理renderFormItem传入自带Form.Item的自定义组件的情况 */
  needFormItemWrap?: boolean;
  /** 渲染不能通过 json 配置出来的表单 */
  renderFormItem?: () => ReactNode;
};

export interface ConfigFormProps {
  /** from表单的配置list */
  list: FormItemConfigDTO[];
  /** from 表单之间的间隔 默认：16 */
  gutter?: number;
  /** 一行划分成多少份 默认：24 */
  gridRowSize?: number;
  /**
   * 是否展示所有的 from item
   * @default true
   */
  isShowAll?: boolean;
  /**
   * 将一列分成几块？默认 4 份。即一列展示4个搜索项
   * 没有通过 span 去计算，方便单独控制每一个的 col 的 span 大小
   */
  proportion?: number;
  /** 放在搜索列表最后面的东西 */
  children?: ReactNode;

  /** 自定义样式 */
  className?: string;
}

export interface ICheckList {
  /** 检验规则，传入正则表达式只能来自 newGyl 下的 regExp.ts 文件，不可直接传入正则表达式 */
  rules: RegExp[];
  /** 检验不通过的提示文案 */
  tip: string;
}
