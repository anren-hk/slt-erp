import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  message,
  Modal,
  Spin,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicWarehouseGetWarehouseById,
  cloudWarehouseDockingConfigQuery,
  cloudWarehouseDockingCreateCloudWarehouseOwnerNo,
  cloudWarehouseDockingSaveOwner,
  cloudWarehouseDockingSaveOwnerWarehouseList,
  hubDockingQimenAppNameList,
  type CloudWarehouseDockingSaveOwnerParams,
} from '@slt/services';
import { CooperativeStatusEnum } from '@slt/utils';
import { useCallback, useEffect } from 'react';
import { useCloudWarehouseConsoleContext } from '../context/store';
import {
  AppKeyConfigTypeEnum,
  dockingTypeMap,
  GoodsOwnerBindingType,
} from '../utils';
import { OrderSubmitCheckbox } from './OrderSubmitCheckbox';
import { OwnerNoInput } from './OwnerNoInput';

/**
 * 货主配置
 */

interface Props {
  id?: string;
  trigger?: JSX.Element;
  open?: boolean;
  warehouseId?: string;
  showDefaultWarehouse?: boolean;
  onCancel?: () => void;
  onSuccess?: () => void;
}
type ValuesType = Omit<CloudWarehouseDockingSaveOwnerParams, 'bindingType'> & {
  warehouse?: {
    label: string;
    value: string;
  };
  bindingMerchantBaseInfo: {
    label: string;
    value: string;
  };
  bindingType: string;
};

export const OwnerSetting = ({
  id,
  trigger,
  open,
  showDefaultWarehouse,
  onCancel,
  onSuccess,
  warehouseId,
}: Props) => {
  const [form] = Form.useForm<ValuesType>();

  const { openTab } = useOpenTab();

  const { mutate: save, isMutating } = useMutation(
    cloudWarehouseDockingSaveOwner,
  );

  const { mutate: createCloudWarehouseOwnerNo } = useMutation(
    cloudWarehouseDockingCreateCloudWarehouseOwnerNo,
  );

  const { reload } = useCloudWarehouseConsoleContext();

  const { isLoading, reload: reloadConfig } = useQuery(
    cloudWarehouseDockingConfigQuery({ id: id! }),
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  // 查询仓库信息（用于新增场景设置初始值）
  const { reload: reloadWarehouse } = useQuery(
    warehouseId ? basicWarehouseGetWarehouseById(warehouseId) : null,
    {
      queryOptions: {
        enabled: false,
      },
      noCache: true,
    },
  );

  /**通过仓库id获取货主编码、仓库编码 */
  const getOwnerCode = useCallback(
    async (warehouseId: string) => {
      const res = await createCloudWarehouseOwnerNo({ warehouseId });
      if (res.success && res.data) {
        const { ownerNo, warehouseNo } = res.data;
        form.setFieldsValue({
          ownerNo,
          warehouseNo,
        });
      }
    },
    [createCloudWarehouseOwnerNo, form],
  );

  // 查询仓库信息并设置表单初始值
  const loadWarehouseAndSetFormValue = useCallback(async () => {
    if (!warehouseId) {
      return;
    }

    // 新增模式：查询仓库信息并设置初始值
    const data = await reloadWarehouse();
    if (data.data) {
      form.setFieldsValue({
        warehouse: {
          value: data.data.id,
          label: data.data.warehouseName || '',
        },
      });
    }

    void getOwnerCode(warehouseId);
  }, [form, getOwnerCode, reloadWarehouse, warehouseId]);

  useEffect(() => {
    void loadWarehouseAndSetFormValue();
  }, [loadWarehouseAndSetFormValue]);

  const handleSubmit = async (cb: () => void) => {
    try {
      const values = await form.validateFields();

      const {
        appKeyConfigId,
        dockingConfig,
        dockingType,
        ownerName,
        ownerNo,
        warehouse,
        warehouseNo,
        enable,
        bindingType,
        bindingMerchantBaseInfo,
      } = values;
      const { label: warehouseName, value: warehouseId } = warehouse ?? {};

      const { success, data } = await save({
        id,
        ownerName,
        dockingType,
        warehouseId,
        warehouseName,
        appKeyConfigId,
        appKeyConfigType: AppKeyConfigTypeEnum.OMS,
        ownerNo,
        warehouseNo,
        enable,
        bindingType: +bindingType,
        bindingMerchantBaseInfoId: bindingMerchantBaseInfo?.value,
        dockingConfig,
      });

      if (success && data) {
        message.success('保存成功');

        reload?.();
        cb();
        onSuccess?.();
      }
    } catch (error) {
      return;
    }
  };

  const handleBeforeTrigger = () => {
    form.resetFields();

    if (showDefaultWarehouse) {
      void loadWarehouseAndSetFormValue();
    } else {
      if (id) {
        // 编辑模式：查询配置信息
        void reloadConfig().then((data) => {
          if (data.data) {
            const {
              warehouseId,
              warehouseName,
              appKeyConfigId,
              ownerName,
              ownerNo,
              dockingWarehouseNo,
              dockingType,
              dockingConfig,
              enable,
              bindingType,
              bindingMerchantBaseInfoId,
              bindingMerchantBaseInfoName,
            } = data.data;
            form.setFieldsValue({
              appKeyConfigId,
              warehouse: {
                value: warehouseId,
                label: warehouseName,
              },
              dockingConfig,
              dockingType,
              ownerName,
              ownerNo,
              warehouseNo: dockingWarehouseNo,
              enable,
              bindingType:
                typeof +bindingType === 'number' ? `${bindingType}` : undefined,
              bindingMerchantBaseInfo: bindingMerchantBaseInfoId
                ? {
                    label: bindingMerchantBaseInfoName,
                    value: bindingMerchantBaseInfoId,
                  }
                : undefined,
            });
          }
        });
      }
    }

    return true;
  };

  const onValuesChange = useCallback(
    (obj: CommonRecord) => {
      /**仓库 */
      if ('warehouse' in obj) {
        if (obj['warehouse']) {
          getOwnerCode(obj['warehouse']?.value);
        } else {
          form.setFieldsValue({
            ownerNo: undefined,
            warehouseNo: undefined,
          });
        }
      }
    },
    [form, getOwnerCode],
  );

  return (
    <Modal
      type="edit"
      title="货主配置"
      size="xl"
      trigger={trigger}
      open={open}
      onCancel={onCancel}
      onBeforeTrigger={handleBeforeTrigger}
      footer={(onCancel) => (
        <Flex justify="space-between" align="center" className="w-full">
          <div />
          <Flex gap={8} align="center">
            <Typography.Text className="text-sm text-text-tertiary">
              关闭弹窗后,可在仓库列表或云仓控制台重新绑定货主
            </Typography.Text>
            <Button onClick={onCancel}>取消</Button>
            <Button
              type="primary"
              onClick={() => {
                void handleSubmit(() => {
                  onCancel?.();
                });
              }}
              loading={isLoading || isMutating}
            >
              保存
            </Button>
          </Flex>
        </Flex>
      )}
    >
      <Flex className="bg-fill-tertiary">
        <Spin spinning={isLoading} wrapperClassName="w-full">
          <Form
            enableUnsavedWarning={false}
            labelCol={{ flex: '70px' }}
            form={form}
            onValuesChange={onValuesChange}
            initialValues={{
              bindingType: GoodsOwnerBindingType.普通货主,
            }}
          >
            <Flex vertical gap={8}>
              <Flex vertical gap={8} className="bg-white px-sm pt-sm">
                <Typography.Text className="text-base">
                  货主基础信息
                </Typography.Text>
                <ConfigForm
                  proportion={3}
                  list={[
                    {
                      type: 'input',
                      formItemProps: {
                        label: '货主名称',
                        name: 'ownerName',
                        rules: [{ required: true, message: '请输入货主名称' }],
                      },
                      fieldProps: {
                        showCount: true,
                        maxLength: 50,
                      },
                    },
                    {
                      type: 'select',
                      formItemProps: {
                        label: '对接类型',
                        name: 'dockingType',
                        rules: [{ required: true, message: '请选择对接类型' }],
                      },
                      fieldProps: {
                        options: dockingTypeMap,
                      },
                    },
                    {
                      type: 'apiSelect',
                      formItemProps: {
                        label: '货主系统',
                        name: 'appKeyConfigId',
                        rules: [{ required: true, message: '请选择货主系统' }],
                      },
                      fieldProps: {
                        request: hubDockingQimenAppNameList,
                        params: {
                          // oms
                          configType: 2,
                        },
                        fieldNames: {
                          value: 'id',
                          label: 'appName',
                        },
                      },
                    },
                    {
                      formItemProps: {
                        label: '货主编码',
                        name: 'ownerNo',
                        rules: [{ required: true, message: '请输入货主编码' }],
                      },
                      fieldProps: {
                        disabled: true,
                      },
                      renderFormItem: () => <OwnerNoInput />,
                    },
                    {
                      type: 'warehouseSelect',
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
                        searchKey: 'searchKey',
                        disabled: !!id,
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
                      type: 'switch',
                      formItemProps: {
                        label: '启用云仓',
                        name: 'enable',
                        initialValue: false,
                      },
                      fieldProps: {
                        valuePropName: 'checked',
                      },
                    },
                  ]}
                />
                <Typography.Text className="text-base">
                  附属信息
                </Typography.Text>
                <ConfigForm
                  proportion={3}
                  list={[
                    {
                      type: 'select',
                      formItemProps: {
                        name: 'bindingType',
                        label: '货主类型',
                        rules: [{ required: true, message: '请选择货主类型' }],
                      },
                      fieldProps: {
                        options: [
                          {
                            label: '普通货主',
                            value: GoodsOwnerBindingType.普通货主,
                          },
                          {
                            label: '分销商货主',
                            value: GoodsOwnerBindingType.分销商货主,
                          },
                        ],
                      },
                    },
                    {
                      type: 'clientSelect',
                      formItemProps: {
                        name: 'bindingMerchantBaseInfo',
                        label: '绑定客户',
                        rules: [{ required: true, message: '请选择绑定客户' }],
                      },
                      fieldProps: {
                        labelInValue: true,
                        params: {
                          enable: true,
                          cooperationStatus: CooperativeStatusEnum.未合作,
                        },
                      },
                      itemUpdateConfig: {
                        showCondition: [
                          {
                            fieldKey: 'bindingType',
                            fieldValue: [GoodsOwnerBindingType.分销商货主],
                          },
                        ],
                      },
                    },
                    {
                      itemUpdateConfig: {
                        showCondition: [
                          {
                            fieldKey: 'bindingType',
                            fieldValue: [GoodsOwnerBindingType.分销商货主],
                          },
                        ],
                      },
                      renderFormItem: () => (
                        <Flex align="center" gap={8}>
                          <SysTooltip title="绑定后系统接收来自该货主的订单时按照供销逻辑进行接单及账务处理" />
                          <Typography.Link
                            underline
                            onClick={() =>
                              openTab(routerMap.distributionPrice.route)
                            }
                          >
                            去设置针对该分销商的分销价格
                          </Typography.Link>
                        </Flex>
                      ),
                    },
                  ]}
                />
              </Flex>
              <Flex vertical gap={8} className="bg-white px-sm pt-sm">
                <Typography.Text className="text-base">
                  货主对接配置
                </Typography.Text>
                <ConfigForm
                  proportion={1}
                  list={[
                    {
                      formItemProps: {
                        label: '接单校验',
                      },
                      renderFormItem: () => <OrderSubmitCheckbox />,
                    },
                  ]}
                />
              </Flex>
            </Flex>
          </Form>
        </Spin>
      </Flex>
    </Modal>
  );
};
