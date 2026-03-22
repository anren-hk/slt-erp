import {
  Button,
  ConfigForm,
  Flex,
  Form,
  message,
  Modal,
  Typography,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  cloudWarehouseMappingGoodsSave,
  cloudWarehouseMappingProductDetail,
} from '@slt/services';
import { useCloudWarehouseConsoleContext } from '../../context/store';

/** 新增商品映射 */

interface Props {
  id?: string;
  trigger?: JSX.Element;
  reload?: () => void;
}

export const AddGoodsMapping = ({ id, trigger, reload }: Props) => {
  const [form] = Form.useForm<any>();

  const { mutate: save, isMutating } = useMutation(
    cloudWarehouseMappingGoodsSave,
  );

  const { reload: reloadMappingProductDetail, isLoading } = useQuery(
    cloudWarehouseMappingProductDetail({ id: id! }),
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  const { activeWarehouse } = useCloudWarehouseConsoleContext();

  const saveLogisticsMapping = async () => {
    try {
      const values = await form.validateFields();
      const { success, data } = await save({
        id,
        cloudWarehouseId: activeWarehouse?.id,
        ...values,
      });
      if (success && data) {
        message.success('保存成功');

        return true;
      }

      return false;
    } catch (error) {
      return false;
    }
  };

  const handleSave = async (cb: () => void) => {
    const result = await saveLogisticsMapping();
    if (result) {
      reload?.();
      cb();
    }
  };

  const handleSaveAndContinue = async () => {
    const result = await saveLogisticsMapping();
    if (result) {
      // 重置，继续新增
      reload?.();
      form.resetFields();
    }
  };

  const handleBeforeTrigger = () => {
    form.resetFields();

    if (id) {
      reloadMappingProductDetail().then((data) => {
        if (data.data) {
          const { skuNo, cloudWarehouseSkuNo } = data.data;

          form.setFieldsValue({
            skuNo,
            cloudWarehouseSkuNo,
          });
        }
      });
    }

    return true;
  };

  return (
    <Modal
      type="edit"
      title={id ? '编辑商品映射' : '新增商品映射'}
      trigger={trigger}
      footer={(onCancel, onOk) => (
        <Flex justify="end" gap={8}>
          <Button onClick={onCancel}>取消</Button>
          {!id ? (
            // 新增才有此功能
            <Button
              color="primary"
              variant="outlined"
              loading={isMutating}
              onClick={handleSaveAndContinue}
            >
              保存并继续
            </Button>
          ) : null}
          <Button
            type="primary"
            loading={isLoading || isMutating}
            onClick={onOk}
          >
            保存
          </Button>
        </Flex>
      )}
      onOk={handleSave}
      onBeforeTrigger={handleBeforeTrigger}
    >
      <Flex className="px-sm">
        <Form
          enableUnsavedWarning={false}
          form={form}
          labelCol={{ flex: '100px' }}
        >
          <ConfigForm
            proportion={1}
            list={[
              {
                formItemProps: {
                  label: '仓库名称',
                  required: true,
                },
                renderFormItem: () => (
                  <Typography.Text>
                    {activeWarehouse?.warehouseName}
                  </Typography.Text>
                ),
              },
              {
                type: 'input',
                formItemProps: {
                  label: '书链通规格编码',
                  name: 'skuNo',
                  rules: [{ required: true, message: '请输入书链通规格编码' }],
                },
                fieldProps: {
                  disabled: !!id,
                },
              },
              {
                type: 'input',
                formItemProps: {
                  label: '云仓规格编码',
                  name: 'cloudWarehouseSkuNo',
                  rules: [{ required: true, message: '请输入云仓规格编码' }],
                },
              },
            ]}
          />
        </Form>
      </Flex>
    </Modal>
  );
};
