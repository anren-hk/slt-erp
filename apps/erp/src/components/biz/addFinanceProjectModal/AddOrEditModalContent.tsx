import type {
  FormItemConfigDTO,
  NewFormInstance,
  TreeDataNodeWithParents,
} from '@slt/base-ui';
import { ConfigForm, Form } from '@slt/base-ui';
import type { AddOrEditModalFormData } from './types';

type Props = {
  form: NewFormInstance<AddOrEditModalFormData>;
  treeData: Array<TreeDataNodeWithParents> | undefined;
  reloadTreeData: () => void;
  onFormFinish: (values: AddOrEditModalFormData) => void;
};

export const AddOrEditModalContent = (props: Props) => {
  const { form, reloadTreeData, treeData, onFormFinish } = props;

  const addOrEditModalFormConfigs: Array<FormItemConfigDTO> = [
    {
      type: 'input',
      formItemProps: {
        label: '项目名称',
        name: 'projectName',
        rules: [{ required: true }],
      },
      fieldProps: {
        placeholder: '请输入名称，50字内',
        maxLength: 50,
        showCount: true,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '项目编码',
        name: 'projectNo',
        rules: [{ required: true }],
      },
      fieldProps: {
        placeholder: '请输入编码，20字内',
        maxLength: 20,
        showCount: true,
      },
    },
    {
      type: 'cascader',
      formItemProps: {
        label: '所属分类',
        name: 'projectCategoryId',
      },
      fieldProps: {
        placeholder: '请选择',
        options: treeData,
        fieldNames: {
          label: 'title',
          value: 'key',
        },
        onDropdownVisibleChange: (visible: boolean) => {
          if (visible) {
            // 展开浮层则请求分类树数据
            reloadTreeData();
          }
        },
        changeOnSelect: true,
      },
    },
  ];

  return (
    <Form
      className="overflow-x-clip"
      form={form}
      enableUnsavedWarning={false}
      autoFocusField
      labelCol={{ span: 4 }}
      mbSize="small"
      onFinish={onFormFinish}
    >
      <ConfigForm list={addOrEditModalFormConfigs} proportion={1} />
    </Form>
  );
};
