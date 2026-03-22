import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type { CascaderProps } from 'antd';
import type { DefaultOptionType } from 'antd/es/cascader';

type BaseOptionType = {
  disabled?: boolean;
  disableCheckbox?: boolean;
  label?: React.ReactNode;
  value?: string | number | null;
  children?: CascaderOptionType[];
};

export type CascaderOptionType = BaseOptionType & CommonRecord;

export type ApiComponentProps<ComponentProps> = {
  request: (par: Record<string, any>) => YTRequest<any> | YTRequest<any>;
  /**
   * 一般而言 request 是惰性的，params 修改会触发 request 的重新请求
   */
  params?: Record<string, number | string | undefined | boolean>;
} & ComponentProps;

export type ApiCascaderProps<
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
  Multiple extends boolean = boolean,
> = ApiComponentProps<
  Omit<
    CascaderProps<OptionType, ValueField, Multiple>,
    'value' | 'onChange'
  > & {
    /**
     * 数据传递仅传递叶子节点的数据
     * 如：Cascader原来选中后数据为['a','b','c']，onChange仅拿到数据'c'
     */
    onlyLeaf?: boolean;
  } & (
      | {
          labelInValue: true;
          value?: DefaultOptionType[];
          onChange?: (value?: DefaultOptionType[]) => void;
        }
      | {
          labelInValue?: false;
          value?: (string | number | null)[];
          onChange?: (value?: (string | number | null)[]) => void;
        }
    )
>;
