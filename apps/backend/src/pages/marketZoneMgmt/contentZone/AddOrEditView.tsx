import { ConfigForm, Form, type NewFormInstance } from '@slt/base-ui';
import { useMemo } from 'react';
import type { ContentZoneAddOrEditFormData } from '../types';
import { getAddOrEditFormItems } from './columns';

type Props = {
  type: 'add' | 'edit';
  form: NewFormInstance<ContentZoneAddOrEditFormData>;
  formLoading: boolean;
  onFormFinish: (values: ContentZoneAddOrEditFormData) => Promise<void>;
};

/**
 * @description 内容专区 - 新增/编辑弹窗内容
 * @author anye
 * @date 2024-12-16
 */
export const AddOrEditView = (props: Props) => {
  const { type, form, formLoading, onFormFinish } = props;

  const configFormList = useMemo(() => {
    return getAddOrEditFormItems({ type });
  }, [type]);

  return (
    <Form
      form={form}
      labelWidth={110}
      enableUnsavedWarning={false}
      loading={formLoading}
      onFinish={onFormFinish}
    >
      <ConfigForm className="w-full" list={configFormList} proportion={1} />
    </Form>
  );
};
