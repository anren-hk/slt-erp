import {
  Alert,
  ConfigForm,
  Flex,
  Form,
  message,
  Modal,
  msgError,
  msgInfo,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { DistributionUpdateSupplierSettingParams } from '@slt/services';
import {
  basicDistributionUpdateSupplierStatus,
  basicDistributorMerchantSelectInput,
} from '@slt/services';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import type { ReactNode } from 'react';
import { DistributionTypeEnum } from '@slt/utils';

interface Props {
  authId?: string;
  id?: string;
  value?: any;
  trigger?: ReactNode;
  disabled?: boolean;
}

export const DeliverySettings = ({
  authId,
  value,
  trigger,
  disabled,
  id,
}: Props) => {
  const [form] = Form.useForm<any>();

  const { mutate: updateSupplierStatus } = useMutation(
    basicDistributionUpdateSupplierStatus,
  );

  const { tableRef } = useGoodsStoreInfoContext();

  const onBeforeTrigger = () => {
    if (!id) {
      const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
      if (!selectedRows?.length) {
        msgInfo('请先勾选数据');
        return false;
      }

      const stopSupplyCount = selectedRows.filter(
        (item) =>
          item.distributionType === DistributionTypeEnum.Distribution &&
          item.supplierSupplyStatus === 3,
      ).length;

      if (stopSupplyCount === selectedRows.length) {
        // 全部【分销商品.供货状态】均为停止供货，则不能设置供货状态
        msgError('勾选的分销商品供应商已停止供货，不支持对下游设置供货状态');
        return false;
      }

      if (stopSupplyCount) {
        msgInfo('已自动过滤掉供应商停止供货的分销商品');
      }
    }

    return true;
  };

  const handleOk = async (cb: () => void) => {
    form.validateFields().then(async (values) => {
      const { configScope, distributionInfoList, status } = values;

      const selectedRowKeys: string[] | undefined = tableRef.current
        ?.getSelectedRows()
        .selectedRows.filter(
          (item) =>
            // 过滤掉【分销商品.供货状态】为停止供货的
            !(
              item.distributionType === DistributionTypeEnum.Distribution &&
              item.supplierSupplyStatus === 3
            ),
        )
        .map((item) => item.id);

      const data: DistributionUpdateSupplierSettingParams = {
        ids: id ? [id] : (selectedRowKeys ?? []),
        configScope,
        status,
        distributionInfoList: distributionInfoList?.map((item: any) => ({
          distributionId: item.value,
          distributionName: item.label,
        })),
      };

      const { success } = await updateSupplierStatus(data);

      if (success) {
        message.success('设置成功');
        tableRef.current?.reload();
        cb?.();
      }
    });
  };

  return (
    <Modal
      type="edit"
      title="供货设置"
      trigger={
        trigger ?? <Typography.Text authId={authId}>供货设置</Typography.Text>
      }
      footer={disabled ? false : undefined}
      onBeforeTrigger={onBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={16}>
        <Alert
          className="px-sm py-xs"
          message="供货设置说明："
          description={
            <Typography.Text>
              1、如果设置为【全部客户-停止供货】，则该商品将从选品市场和分销商城下架
              <br />
              2、分销商品被供应商停止供货后，其供货状态也将同步变更为停止供货且不可设置
            </Typography.Text>
          }
          type="info"
        />
        <Flex className="px-sm">
          <Form
            clearOnDestroy
            enableUnsavedWarning={false}
            form={form}
            labelWidth={80}
            disabled={disabled}
            initialValues={value}
          >
            <ConfigForm
              isShowAll
              proportion={1}
              list={[
                {
                  type: 'radio',
                  formItemProps: {
                    label: '设置范围',
                    name: 'configScope',
                    initialValue: 0,
                  },
                  fieldProps: {
                    options: [
                      { label: '全部客户', value: 0 },
                      { label: '指定客户', value: 1 },
                    ],
                  },
                },
                {
                  type: 'clientSelect',
                  itemUpdateConfig: {
                    showCondition: [
                      {
                        fieldKey: 'configScope',
                        fieldValue: [1],
                      },
                    ],
                  },
                  formItemProps: {
                    label: ' ',
                    name: 'distributionInfoList',
                    required: false,
                    rules: [
                      {
                        required: true,
                        message: '请选择客户',
                      },
                    ],
                  },
                  fieldProps: {
                    placeholder: '请选择客户',
                    request: basicDistributorMerchantSelectInput,
                    params: {
                      cooperationStatus: 4,
                      enable: true,
                      permission: false,
                    },
                    labelInValue: true,
                    mode: 'multiple',
                  },
                },
                {
                  type: 'radio',
                  formItemProps: {
                    label: '供货状态',
                    name: 'status',
                    initialValue: 1,
                  },
                  fieldProps: {
                    options: [
                      { label: '供货', value: 1 },
                      { label: '停止供货', value: 2 },
                    ],
                  },
                },
              ]}
            />
          </Form>
        </Flex>
      </Flex>
    </Modal>
  );
};
