import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  ConfigForm,
  Flex,
  Form,
  message,
  Modal,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionBatchConfigShippingTemplate,
  fareTemplateSelectInputPlatformData,
} from '@slt/services';
import { useGoodsStoreInfoContext } from '../context/PageContext';

// 设置运费模板

interface Props {
  authId: string;
}

export const SettingFareTemplate = (props: Props) => {
  const { authId } = props;
  const [form] = Form.useForm<any>();
  const { tableRef } = useGoodsStoreInfoContext();

  const { mutate: batchConfigShippingTemplate, isMutating } = useMutation(
    basicDistributionBatchConfigShippingTemplate,
  );

  const onBeforeTrigger = () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      message.info('请先勾选数据');
      return false;
    }

    form.resetFields();

    return true;
  };

  const handleOk = async (cb: () => void) => {
    form.validateFields().then(async (values) => {
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys || [];

      const { success, data } = await batchConfigShippingTemplate({
        distributionSpuIds: selectedRowKeys,
        templateId: values.template.value,
        templateName: values.template.label,
      });

      if (success && data) {
        message.success('设置成功');
        tableRef.current?.reload();
        cb();
      }
    });
  };

  const { openTab } = useOpenTab();

  const handleAddFareTemplate = () => {
    openTab(routerMap.fareTemplate.route);
  };

  return (
    <Modal
      type="edit"
      title="设置运费模板"
      trigger={<Typography.Text authId={authId}>设置运费模板</Typography.Text>}
      okButtonProps={{
        loading: isMutating,
      }}
      onBeforeTrigger={onBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical className="px-sm">
        <Flex gap={4}>
          <Typography.Text className="text-description">
            说明：运费收入模板从【按平台资料设置运费收入模板】中选择
          </Typography.Text>
          <Typography.Link onClick={handleAddFareTemplate}>
            新增模板
          </Typography.Link>
        </Flex>
        <Form enableUnsavedWarning={false} form={form}>
          <ConfigForm
            proportion={1}
            list={[
              {
                type: 'fareTemplateIncomeSelect',
                formItemProps: {
                  label: '运费收入模板',
                  name: 'template',
                  rules: [{ required: true, message: '请选择运费收入模板' }],
                },
                fieldProps: {
                  labelInValue: true,
                  request: fareTemplateSelectInputPlatformData,
                },
              },
            ]}
          />
        </Form>
      </Flex>
    </Modal>
  );
};
