import { useUserInfo } from '@/store/system';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  IconFont,
  Modal,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  cloudWarehouseDockingSaveOwnerClaimSubmit,
  cloudWarehouseDockingSaveOwnerWarehouseList,
  hubDockingQimenAppNameList,
} from '@slt/services';
import { useEffect, useState } from 'react';
import { AppKeyConfigTypeEnum } from '../../utils';

interface Props {
  trigger: JSX.Element;
}

export const ClaimOwner = (props: Props) => {
  const { trigger } = props;

  const [isSuccess, setIsSuccess] = useState(false);

  const [form] = Form.useForm<any>();

  const { tenantId } = useUserInfo() || {};
  const ownerSystem = Form.useWatch('appKeyConfig', form);
  const warehouse = Form.useWatch('warehouse', form);

  useEffect(() => {
    if (tenantId) {
      const { value: warehouseId } = warehouse ?? {};

      const code = warehouseId ? `SLT${tenantId}_${warehouseId}` : undefined;

      form.setFieldsValue({
        ownerNo: code,
        warehouseNo: code,
      });
    }
  }, [tenantId, warehouse, form]);

  const { mutate } = useMutation(cloudWarehouseDockingSaveOwnerClaimSubmit);

  const handleSubmit = async () => {
    const values = form.getFieldsValue();

    const { ownerNo, warehouse, appKeyConfig, warehouseNo, sellerName } =
      values ?? {};
    const { value: warehouseId, label: warehouseName } = warehouse ?? {};
    const {
      key: appKeyConfigId,
      value: appKeyConfigAppKey,
      label: appKeyConfigName,
    } = appKeyConfig ?? {};

    const { success, data } = await mutate({
      appKeyConfigType: AppKeyConfigTypeEnum.OMS,
      appKeyConfigId,
      appKeyConfigName,
      appKeyConfigAppKey,
      ownerNo,
      warehouseId,
      warehouseName,
      warehouseNo,
      sellerName,
    });

    if (success && data) {
      setIsSuccess(true);
    }
  };

  const handleBeforeTrigger = () => {
    setIsSuccess(false);

    form.resetFields();

    return true;
  };

  return (
    <Modal
      type="edit"
      title="认领货主"
      size="m"
      trigger={trigger}
      onOk={handleSubmit}
      onBeforeTrigger={handleBeforeTrigger}
      footer={(onCancel, onOk) => (
        <Flex gap={8} justify="end">
          {!isSuccess ? (
            <>
              <Button onClick={onCancel}>取消</Button>
              <Button type="primary" onClick={onOk}>
                提交认领
              </Button>
            </>
          ) : (
            <Button type="primary" onClick={onCancel}>
              我知道了
            </Button>
          )}
        </Flex>
      )}
    >
      <Flex justify="center" className="h-[360px]">
        {!isSuccess ? (
          <Flex vertical justify="center" gap={16} className="w-[450px]">
            <Form
              enableUnsavedWarning={false}
              labelCol={{ flex: '70px' }}
              form={form}
            >
              <ConfigForm
                proportion={1}
                list={[
                  {
                    type: 'apiSelect',
                    formItemProps: {
                      label: '货主系统',
                      name: 'appKeyConfig',
                      rules: [{ required: true, message: '请选择货主系统' }],
                    },
                    fieldProps: {
                      request: hubDockingQimenAppNameList,
                      params: {
                        // oms
                        configType: 2,
                      },
                      labelInValue: true,
                      fieldNames: {
                        key: 'id',
                        value: 'appKey',
                        label: 'appName',
                      },
                    },
                  },
                  {
                    formItemProps: {
                      label: 'appKey',
                    },
                    renderFormItem: () => {
                      return (
                        <Typography.Text>
                          {ownerSystem?.value ?? '-'}
                        </Typography.Text>
                      );
                    },
                  },
                  {
                    type: 'input',
                    formItemProps: {
                      label: '货主编码',
                      name: 'ownerNo',
                    },
                    fieldProps: {
                      disabled: true,
                    },
                  },
                  {
                    type: 'apiSelect',
                    formItemProps: {
                      label: '所属仓库',
                      name: 'warehouse',
                      rules: [{ required: true, message: '请选择所属仓库' }],
                    },
                    fieldProps: {
                      labelInValue: true,
                      request: cloudWarehouseDockingSaveOwnerWarehouseList,
                      fieldNames: {
                        value: 'id',
                        label: 'warehouseName',
                      },
                    },
                  },
                  {
                    type: 'input',
                    formItemProps: {
                      label: '仓库编码',
                      name: 'warehouseNo',
                    },
                    fieldProps: {
                      disabled: true,
                    },
                  },
                  {
                    type: 'input',
                    formItemProps: {
                      label: '商家名称',
                      name: 'sellerName',
                      extra:
                        '对接方在奇门控制台申请上线时填写的商家名称，可在申请截图中查看',
                      rules: [{ required: true, message: '请输入商家名称' }],
                    },
                  },
                ]}
              />
            </Form>
          </Flex>
        ) : (
          <Flex vertical align="center">
            <IconFont type="icon-img_chenggong" className="text-[128px]" />
            <Typography.Text className="text-lg font-strong">
              您的认领已提交，请联系书链通客服人员操作
            </Typography.Text>
          </Flex>
        )}
      </Flex>
    </Modal>
  );
};
