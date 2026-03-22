import type { FormItemConfigDTO, NewFormInstance } from '@slt/base-ui';
import { ConfigForm, Form } from '@slt/base-ui';
import type { AddOrEditModalFormData } from './types';

const addOrEditModalFormConfigs: Array<FormItemConfigDTO> = [
  {
    type: 'input',
    formItemProps: {
      label: '类型名称',
      name: 'name',
      rules: [{ required: true }],
    },
    fieldProps: {
      placeholder: '请输入名称，50字内',
      maxLength: 50,
      showCount: true,
    },
  },
];

type Props = {
  form: NewFormInstance<AddOrEditModalFormData>;
  onFormFinish: (values: AddOrEditModalFormData) => void;
};

export const AddOrEditModalContent = (props: Props) => {
  const { form, onFormFinish } = props;

  return (
    <Form
      className="overflow-x-clip"
      form={form}
      enableUnsavedWarning={false}
      autoFocusField
      onFinish={onFormFinish}
    >
      <ConfigForm list={addOrEditModalFormConfigs} proportion={1} />
    </Form>
  );
};
