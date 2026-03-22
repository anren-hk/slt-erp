import type {
  FormItemConfigDTO,
  NewFormInstance,
  TreeDataNodeWithParents,
} from '@slt/base-ui';
import { ConfigForm, Form } from '@slt/base-ui';
import { useMemo } from 'react';
import type { AddOrEditModalFormData } from './types';

type Props = {
  form: NewFormInstance<AddOrEditModalFormData>;
  loading?: boolean;
  treeData: Array<TreeDataNodeWithParents> | undefined;
  onFormFinish: (values: AddOrEditModalFormData) => void;
};

export const AddOrEditModalContent = (props: Props) => {
  const { form, loading = false, treeData, onFormFinish } = props;

  const addOrEditModalFormConfigs = useMemo((): Array<FormItemConfigDTO> => {
    return [
      {
        type: 'cascader',
        formItemProps: {
          label: '上级类目',
          name: 'parentId',
        },
        fieldProps: {
          placeholder: '请选择',
          options: treeData,
          fieldNames: {
            label: 'title',
            value: 'key',
          },
          changeOnSelect: true,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '类目名称',
          name: 'categoryName',
          rules: [{ required: true }],
        },
        fieldProps: {
          placeholder: '请输入名称，20字内',
          maxLength: 20,
          showCount: true,
        },
      },
    ];
  }, [treeData]);

  return (
    <Form
      className="mt-sm overflow-x-clip"
      form={form}
      enableUnsavedWarning={false}
      autoFocusField
      loading={loading}
      labelCol={{ span: 4 }}
      onFinish={onFormFinish}
    >
      <ConfigForm list={addOrEditModalFormConfigs} proportion={1} />
    </Form>
  );
};
