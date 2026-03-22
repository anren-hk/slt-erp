import type { CommonRecord } from '@slt/base-utils';
import type { ReactNode, Ref } from 'react';

type Option = {
  label: string;
  value: string;
};

type FieldNames = {
  label: string;
  value: string;
};

export type TableSelectProps = {
  popoverWidth?: number;
  value?: Option;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  suffix?: ReactNode;
  prefix?: ReactNode;
  inputRef?: Ref<any>;
  offset?: [number, number];
  onChange?: (value?: Option) => void;
  onBlur?: (value?: Option) => void;
  onSelect?: (value: Option, selected: CommonRecord) => void;
  fetchDataSource: (params: { searchKey?: string }) => Promise<any>;
  fieldNames?: FieldNames;
};
