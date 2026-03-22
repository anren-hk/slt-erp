import type { FormProps } from '../form/baseForm/BaseForm.types';
import type { ConfigFormProps } from '../form/configForm/ConfigForm.types';
import type { PartitionProps } from '../partition/Partition.type';

export type PartitionFormConfigType = {
  /** Partition唯一标识 */
  key: string;
  /** ConfigForm props */
  configFormProps?: Partial<ConfigFormProps>;
  /** Partition props */
  partitionProps: Omit<PartitionProps, 'children'>;
  /** Partition模块中无法用ConfigForm配置的内容 */
  extra?: React.ReactNode;
};

export type PartitionFormPageProps = {
  /** 表单props */
  formProps: FormProps;
  /** 页面footer */
  footer?: React.ReactNode;
  /** 表单内容(用Partition包裹) */
  children: React.ReactNode[] | React.ReactNode;
  /** 额外内容 */
  topSlot?: React.ReactNode;
};
