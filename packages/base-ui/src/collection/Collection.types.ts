import type {
  BasicFormItemConfigType,
  FormItemConfigDTO,
} from '../form/configForm/ConfigForm.types';
import type { FormItemProps } from 'antd';

export type CollectionContentValueType = Exclude<
  BasicFormItemConfigType,
  'collection'
>;

type OptionFormItemProps = {
  /** FormItem的label 作为下拉选项的label */
  label: string;
  /** FormItem的name 作为下拉选项的value */
  name: string;
} & Omit<FormItemProps, 'shouldUpdate' | 'label' | 'name'>;

export type CollectionNameOptionConfigDTO = Pick<
  FormItemConfigDTO,
  'fieldProps' | 'needFormItemWrap' | 'renderFormItem'
> & {
  formItemProps: OptionFormItemProps;
  /** 表单项类型 */
  type?: CollectionContentValueType;
};

export type CollectionProps = {
  /** 下拉数据及对应的表单项配置 */
  nameOptions: CollectionNameOptionConfigDTO[];
  /** 下拉默认选中的值; 不传时默认取options的第一个值 */
  initialName?: string;
  /** collection组件是否禁用 */
  disabled?: boolean;
  /**  */
  labelSelectName?: string;
  formItemProps?: OptionFormItemProps;
  /**布局方式
   * @default horizontal
   */
  layout?: 'horizontal' | 'vertical';
  /**collection组件切换选项时是否将上一次的值保留为初始值
   * @default false
   */
  isRetainLastValue?: boolean;
  basicValueTypeMap: Record<
    BasicFormItemConfigType,
    (config: FormItemConfigDTO) => React.ReactElement
  >;
  onSelectChange?: (name: string) => void;
};
