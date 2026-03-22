import { useCallback, useMemo } from 'react';
import {
  Button,
  ConfigForm,
  Form,
  Modal,
  msgSuccess,
  Space,
  type FormItemConfigDTO,
  type OnCancel,
} from '@slt/base-ui';
import { QimenConfigTypeEnum } from '@slt/utils';
import {
  hubDockingQimenAppKeySave,
  type HubDockingQimenAppKeySaveParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';

type AddMSModalProps = {
  type: QimenConfigTypeEnum;
  reload: () => void;
};

export const AddMSModal = ({ type, reload }: AddMSModalProps) => {
  const [form] = Form.useForm<HubDockingQimenAppKeySaveParams>();

  const { mutate: saveAppKey, isMutating } = useMutation(
    hubDockingQimenAppKeySave,
  );

  const configType = type === QimenConfigTypeEnum.WMS ? 'WMS' : 'OMS';

  const configList: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: `${configType}名称`,
          name: `appName`,
          rules: [{ required: true, message: '请输入名称' }],
        },
        fieldProps: {
          maxLength: 50,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: 'AppKey',
          name: `appKey`,
          rules: [{ required: true, message: '请输入AppKey' }],
        },
        fieldProps: {
          maxLength: 50,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '备注',
          name: `remark`,
        },
        fieldProps: {
          maxLength: 50,
        },
      },
    ];
  }, [configType]);

  const handleSave = useCallback(
    (cb?: OnCancel) => {
      form.validateFields().then(async (values) => {
        const res = await saveAppKey({
          ...values,
          configType: Number(type),
        });
        if (res.success) {
          msgSuccess('操作成功');
          reload();
          form.resetFields();
          cb?.();
        }
      });
    },
    [form, reload, saveAppKey, type],
  );

  const renderFooter = useCallback(
    (onCancel: OnCancel) => {
      return (
        <Space>
          <Button
            type="primary"
            loading={isMutating}
            onClick={() => handleSave(onCancel)}
          >
            保存
          </Button>
          <Button
            color="primary"
            variant="outlined"
            loading={isMutating}
            onClick={() => handleSave()}
          >
            保存并继续
          </Button>
          <Button onClick={onCancel}>取消</Button>
        </Space>
      );
    },
    [handleSave, isMutating],
  );

  return (
    <Modal
      title={`新增${configType}`}
      type="edit"
      footer={renderFooter}
      afterOpenChange={() => form.resetFields()}
      trigger={<Button type="primary">新增</Button>}
    >
      <Form
        enableUnsavedWarning={false}
        autoFocusField
        form={form}
        labelWidth={68}
        className="w-full overflow-x-hidden"
      >
        <ConfigForm list={configList} proportion={1} />
      </Form>
    </Modal>
  );
};
