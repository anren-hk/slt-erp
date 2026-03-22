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
import {
  CodesInputSelectModal,
  GoodsSkuDistributionType,
} from '@/components/biz';

/**我是云仓-ERP商品映射-新增商品映射 */

interface Props {
  id?: string;
  trigger?: JSX.Element;
  reload?: () => void;
}

export const AddErpGoodsMapping = ({ id, trigger, reload }: Props) => {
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
      const { cloudWarehouseSkuNo, skuNo = [] } = values;
      const params = {
        id,
        cloudWarehouseId: activeWarehouse?.id,
        cloudWarehouseSkuNo,
        skuNo: skuNo[0]?.code,
        skuId: skuNo[0]?.key, //如果是通过选择的规格编码则需要传skuId
      };

      const { success, data } = await save(params);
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
          const { cloudWarehouseSkuNo, skuNo, skuId } = data.data;
          form.setFieldsValue({
            cloudWarehouseSkuNo,
            skuNo: [{ code: skuNo, key: skuId }],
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
                  label: '货主名称',
                  required: true,
                },
                renderFormItem: () => (
                  <Typography.Text>
                    {activeWarehouse?.ownerName}
                  </Typography.Text>
                ),
              },
              {
                type: 'input',
                formItemProps: {
                  label: 'ERP规格编码',
                  name: 'cloudWarehouseSkuNo',
                  rules: [{ required: true, message: '请输入ERP规格编码' }],
                },
                fieldProps: {
                  disabled: !!id,
                },
              },
              {
                formItemProps: {
                  label: '书链通规格编码',
                  name: 'skuNo',
                  rules: [{ required: true, message: '请输入书链通规格编码' }],
                },
                renderFormItem: () => (
                  <CodesInputSelectModal
                    selectionType="radio"
                    codeField="goodsSkuNo"
                    codeKey="id"
                    tableRowKey="id"
                    inputProps={{
                      placeholder: '请输入书链通规格编码',
                    }}
                    distributionTypes={[
                      GoodsSkuDistributionType.商品,
                      GoodsSkuDistributionType.分销,
                      GoodsSkuDistributionType.组合,
                    ]}
                  />
                ),
              },
            ]}
          />
        </Form>
      </Flex>
    </Modal>
  );
};
