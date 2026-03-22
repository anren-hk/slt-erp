import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  message,
  Modal,
  QuestionCircleOutlined,
  Spin,
  SysTooltip,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicSupplierMerchantSelectInput,
  basicWarehouseGetWarehouseById,
  cloudWarehouseDockingConfigQuery,
  cloudWarehouseDockingSaveCloudWarehouse,
  cloudWarehouseDockingSaveCloudWarehouseSysWarehouseList,
  hubDockingQimenAppNameList,
  type CloudWarehouseDockingSaveCloudWarehouseParams,
} from '@slt/services';
import { CooperativeStatusEnum } from '@slt/utils';
import { useCloudWarehouseConsoleContext } from '../context/store';
import {
  AppKeyConfigTypeEnum,
  CloudWarehouseBindingType,
  dockingTypeMap,
} from '../utils';
import { EnableSwitch } from './EnableSwitch';
import { OwnerNoInput } from './OwnerNoInput';
import { ShopNameSelect } from './ShopNameSelect';
import { useCallback, useEffect } from 'react';

/**
 * 云仓配置
 */

interface Props {
  id?: string;
  trigger?: JSX.Element;
  open?: boolean;
  showDefaultWarehouse?: boolean;
  onCancel?: () => void;
  onSuccess?: () => void;
  warehouseId?: string;
}

type ValuesType = Omit<
  CloudWarehouseDockingSaveCloudWarehouseParams,
  'bindingType'
> & {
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

export const CloudWarehouseSetting = ({
  id,
  trigger,
  open,
  warehouseId,
  showDefaultWarehouse,
  onCancel,
  onSuccess,
}: Props) => {
  const [form] = Form.useForm<ValuesType>();

  const { openTab } = useOpenTab();

  const { isLoading, reload: reloadConfig } = useQuery(
    cloudWarehouseDockingConfigQuery({ id: id! }),
    {
      queryOptions: {
        enabled: false,
      },
      noCache: true,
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

  const { reload } = useCloudWarehouseConsoleContext();

  const { mutate: save, isMutating } = useMutation(
    cloudWarehouseDockingSaveCloudWarehouse,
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
  }, [form, reloadWarehouse, warehouseId]);

  useEffect(() => {
    void loadWarehouseAndSetFormValue();
  }, [loadWarehouseAndSetFormValue]);

  const handleSubmit = async (cb: () => void) => {
    try {
      const values = await form.validateFields();
      const {
        appKeyConfigId,
        warehouse,
        dockingConfig,
        dockingType,
        ownerNo,
        warehouseNo,
        enable,
        bindingType,
        bindingMerchantBaseInfo,
        cpWarehouse,
        dockingExt,
      } = values;
      const { label: warehouseName, value: warehouseId } = warehouse ?? {};

      const { success, data } = await save({
        id,
        bindingType: +bindingType,
        bindingMerchantBaseInfoId: bindingMerchantBaseInfo?.value,
        dockingType,
        warehouseId,
        warehouseName,
        appKeyConfigId,
        appKeyConfigType: AppKeyConfigTypeEnum.WMS,
        ownerNo,
        warehouseNo,
        enable,
        dockingConfig,
        cpWarehouseId: cpWarehouse?.value ? `${cpWarehouse.value}` : undefined,
        cpWarehouseName: cpWarehouse?.label ? cpWarehouse?.label : undefined,
        dockingExt,
      });

      if (success && data) {
        message.success('保存成功');
        reload?.();
        cb();
        onSuccess?.();
      }
    } catch {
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
              ownerNo,
              dockingWarehouseNo,
              dockingType,
              dockingConfig,
              enable,
              bindingType,
              bindingMerchantBaseInfoId,
              bindingMerchantBaseInfoName,
              cpWarehouseId,
              cpWarehouseName,
              dockingExt,
            } = data.data;
            form.setFieldsValue({
              appKeyConfigId,
              warehouse: {
                value: warehouseId,
                label: warehouseName,
              },
              dockingConfig,
              dockingType,
              ownerNo,
              warehouseNo: dockingWarehouseNo,
              cpWarehouse: {
                value: cpWarehouseId,
                label: cpWarehouseName,
              },
              enable,
              bindingType:
                typeof +bindingType === 'number' ? `${bindingType}` : undefined,
              bindingMerchantBaseInfo: bindingMerchantBaseInfoId
                ? {
                    label: bindingMerchantBaseInfoName,
                    value: bindingMerchantBaseInfoId,
                  }
                : undefined,
              dockingExt,
            });
          }
        });
      }
    }

    return true;
  };

  return (
    <Modal
      type="edit"
      title="云仓配置"
      size="xl"
      open={open}
      onCancel={onCancel}
      trigger={trigger}
      onBeforeTrigger={handleBeforeTrigger}
      footer={(onCancel) => (
        <Flex justify="space-between" align="center" className="w-full">
          <div />
          <Flex gap={8} align="center">
            <Typography.Text className="text-sm text-text-tertiary">
              关闭弹窗后,可在仓库列表或云仓控制台重新绑定云仓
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
            initialValues={{
              bindingType: CloudWarehouseBindingType.普通云仓,
            }}
          >
            <Flex vertical gap={8}>
              <Flex vertical gap={8} className="bg-white px-sm pt-sm">
                <Typography.Text className="text-base">
                  云仓基础信息
                </Typography.Text>
                <ConfigForm
                  proportion={3}
                  list={[
                    {
                      type: 'warehouseSelect',
                      formItemProps: {
                        label: '系统仓库',
                        name: 'warehouse',
                        rules: [{ required: true, message: '请选择系统仓库' }],
                      },
                      fieldProps: {
                        labelInValue: true,
                        request:
                          cloudWarehouseDockingSaveCloudWarehouseSysWarehouseList,
                        fieldNames: {
                          value: 'id',
                          label: 'warehouseName',
                        },
                        searchKey: 'searchKey',
                        disabled: !!id,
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
                        label: '云仓系统',
                        name: 'appKeyConfigId',
                        rules: [{ required: true, message: '请选择云仓系统' }],
                      },
                      fieldProps: {
                        request: hubDockingQimenAppNameList,
                        params: {
                          // wms
                          configType: 1,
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
                      },
                      renderFormItem: () => <OwnerNoInput />,
                    },
                    {
                      type: 'input',
                      formItemProps: {
                        label: '仓库编码',
                        name: 'warehouseNo',
                      },
                      fieldProps: {
                        maxLength: 50,
                        showCount: true,
                      },
                    },
                    {
                      type: 'warehouseSelect',
                      formItemProps: {
                        label: '次品仓库',
                        name: 'cpWarehouse',
                        rules: [{ required: false, message: '请选择次品仓库' }],
                      },
                      fieldProps: {
                        labelInValue: true,
                        params: {
                          enable: true,
                        },
                        fieldNames: {
                          value: 'id',
                          label: 'warehouseName',
                        },
                      },
                    },
                    {
                      formItemProps: {
                        label: '启用状态',
                        name: 'enable',
                        initialValue: false,
                      },
                      colProps: {
                        span: 12,
                      },
                      fieldProps: {
                        valuePropName: 'checked',
                      },
                      renderFormItem: () => <EnableSwitch />,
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
                        label: '云仓类型',
                        rules: [{ required: true, message: '请选择云仓类型' }],
                      },
                      fieldProps: {
                        options: [
                          {
                            label: '普通云仓',
                            value: CloudWarehouseBindingType.普通云仓,
                          },
                          {
                            label: '供应商云仓',
                            value: CloudWarehouseBindingType.供应商云仓,
                          },
                        ],
                      },
                    },
                    {
                      type: 'supplierSelect',
                      formItemProps: {
                        name: 'bindingMerchantBaseInfo',
                        label: '绑定供应商',
                        rules: [
                          { required: true, message: '请选择绑定供应商' },
                        ],
                      },
                      fieldProps: {
                        labelInValue: true,
                        params: {
                          enable: true,
                          cooperationStatus: CooperativeStatusEnum.未合作,
                        },
                        request: basicSupplierMerchantSelectInput,
                      },
                      itemUpdateConfig: {
                        showCondition: [
                          {
                            fieldKey: 'bindingType',
                            fieldValue: [CloudWarehouseBindingType.供应商云仓],
                          },
                        ],
                      },
                    },
                    {
                      itemUpdateConfig: {
                        showCondition: [
                          {
                            fieldKey: 'bindingType',
                            fieldValue: [CloudWarehouseBindingType.供应商云仓],
                          },
                        ],
                      },
                      renderFormItem: () => (
                        <Flex align="center" gap={8}>
                          <SysTooltip title="绑定后系统将订单推送至该供应商时会按照分销/代销逻辑进行推单和账务处理" />
                          <Typography.Link
                            underline
                            onClick={() =>
                              openTab(routerMap.supplierCostPrice.route)
                            }
                          >
                            去设置针对该供应商的采购结算价
                          </Typography.Link>
                        </Flex>
                      ),
                    },
                    {
                      type: 'switch',
                      formItemProps: {
                        label: (
                          <>
                            根据商品默认供应商重算订单供应商
                            <Tooltip title="如果商品没有维护默认供应商，则取该云仓绑定的供应商">
                              <QuestionCircleOutlined />
                            </Tooltip>
                          </>
                        ),
                        name: [
                          'dockingExt',
                          'reassignSupplierBySkuDefaultSupplier',
                        ],
                        labelCol: {
                          flex: '220px',
                        },
                      },
                      fieldProps: {
                        valuePropName: 'checked',
                      },
                      itemUpdateConfig: {
                        showCondition: [
                          {
                            fieldKey: 'bindingType',
                            fieldValue: [CloudWarehouseBindingType.供应商云仓],
                          },
                        ],
                      },
                    },
                  ]}
                />
              </Flex>
              <Flex vertical gap={8} className="bg-white px-sm pt-sm">
                <Typography.Text className="text-base">
                  云仓对接配置
                </Typography.Text>
                <ConfigForm
                  proportion={3}
                  list={[
                    {
                      type: 'switch',
                      formItemProps: {
                        label: '分销订单使用固定店铺名称推送',
                        name: ['dockingConfig', 'isUseFixedShopName', 'switch'],
                        labelCol: {
                          flex: '180px',
                        },
                      },
                      fieldProps: {
                        valuePropName: 'checked',
                      },
                    },

                    {
                      formItemProps: {
                        label: '店铺名称统一使用',
                        name: [
                          'dockingConfig',
                          'isUseFixedShopName',
                          'shopNameType',
                        ],
                        labelCol: {
                          flex: '110px',
                        },
                        rules: [{ required: true, message: '请选择' }],
                      },
                      colProps: {
                        span: 12,
                      },
                      itemUpdateConfig: {
                        showCondition: [
                          {
                            fieldKey: [
                              'dockingConfig',
                              'isUseFixedShopName',
                              'switch',
                            ],
                            fieldValue: [true],
                          },
                        ],
                      },
                      renderFormItem: () => <ShopNameSelect />,
                    },
                  ]}
                />
                <ConfigForm
                  proportion={3}
                  list={[
                    {
                      type: 'switch',
                      formItemProps: {
                        label: (
                          <>
                            自动确认云仓推送的盘点单
                            <Tooltip title="开启后，云仓推送盘点单时，系统自动生成已确认的盘点单变更本地库存">
                              <QuestionCircleOutlined />
                            </Tooltip>
                          </>
                        ),
                        name: ['dockingConfig', 'autoConfirmStockTakeOrder'],
                        labelCol: {
                          flex: '180px',
                        },
                      },
                      fieldProps: {
                        valuePropName: 'checked',
                      },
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
