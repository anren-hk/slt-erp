import type { FormInstance } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { Form } from 'antd-mobile';

export type FormComponentProps<T> = {
  form?: FormInstance<T>;
  formColumns: QueryFormListItem[];
  onFinish: (values: T) => void;
  beforeReset?: () => void;
  setRequestParams?: React.Dispatch<React.SetStateAction<T | undefined>>;
};

export type FormInstanceType<T> = ReturnType<typeof Form.useForm<T>>[0];
