import type { FormItemConfigDTO, NewFormInstance } from '@slt/base-ui';
import { ConfigForm, Form } from '@slt/base-ui';
import type { AddOrEditModalFormData } from './types';

const addOrEditModalFormConfigs: Array<FormItemConfigDTO> = [
  {
    type: 'input',
    formItemProps: {
      label: '标签名称',
      name: 'tagName',
      rules: [{ required: true }],
    },
    fieldProps: {
      placeholder: '请输入名称，10字内',
      maxLength: 10,
      showCount: true,
    },
  },
];

type Props = {
  form: NewFormInstance<AddOrEditModalFormData>;
  loading?: boolean;
  onFormFinish: (values: AddOrEditModalFormData) => void;
};

export const AddOrEditModalContent = (props: Props) => {
  const { form, loading = false, onFormFinish } = props;

  return (
    <Form
      className="overflow-x-clip"
      form={form}
      enableUnsavedWarning={false}
      autoFocusField
      loading={loading}
      onFinish={onFormFinish}
    >
      <ConfigForm list={addOrEditModalFormConfigs} proportion={1} />
    </Form>
  );
};
