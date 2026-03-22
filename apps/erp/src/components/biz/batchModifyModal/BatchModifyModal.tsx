import {
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  Select,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  distributorMerchantBatchUpdateDistributorLevel,
  distributorMerchantBatchUpdateSale,
  supplierMerchantBatchUpdateSale,
  userLikeName,
} from '@slt/services';
import { DistributorLevelEnum, enumToOptions, MerchantType } from '@slt/utils';
import { useCallback } from 'react';
import { StaffSelect } from '../appConfigForm/formComponents/StaffSelect';
import type { BatchModifyModalProps } from './types';

const { Text } = Typography;

type Props = BatchModifyModalProps;

export const BatchModifyModal = (props: Props) => {
  const { type, tableRef, merchantType } = props;
  const [form] = Form.useForm<any>();
  const { mutate: mutateBatchUpdateDistributorLevel } = useMutation(
    distributorMerchantBatchUpdateDistributorLevel,
  );

  const { mutate: mutateBatchUpdateSale } = useMutation(
    merchantType === MerchantType.DISTRIBUTOR
      ? distributorMerchantBatchUpdateSale
      : supplierMerchantBatchUpdateSale,
  );
  const label = type === 'sales' ? '所属销售' : '折扣等级';

  /** 检查是否选择了数据 */
  const checkSelection = useCallback((): boolean => {
    const selectedRowKeys =
      tableRef?.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      msgInfo('请先勾选数据');
      return false;
    }

    form.resetFields();
    return true;
  }, [form, tableRef]);

  const handleOk = async (cb: () => void) => {
    const formValues = await form.validateFields();
    const selectedRowKeys =
      tableRef?.current?.getSelectedRows().selectedRowKeys;
    const valueItem = formValues[type];
    if (type === 'sales') {
      const res = await mutateBatchUpdateSale({
        idList: selectedRowKeys,
        saleId: valueItem?.value,
        saleName: valueItem?.label,
      });
      if (res.success) {
        msgSuccess('批量修改成功');
        cb();
        tableRef?.current?.reload();
      }
    } else if (type === 'distributorLevel') {
      const res = await mutateBatchUpdateDistributorLevel({
        idList: selectedRowKeys,
        distributorLevel: valueItem,
      });
      if (res.success) {
        msgSuccess('批量修改成功');
        cb();
        tableRef?.current?.reload();
      }
    }
  };

  return (
    <Modal
      title={`批量修改${label}`}
      type="edit"
      trigger={<Text>{label}</Text>}
      onBeforeTrigger={checkSelection}
      onOk={handleOk}
    >
      <Form enableUnsavedWarning={false} form={form}>
        {type === 'sales' ? (
          <Form.Item
            label="所属销售"
            name="sales"
            rules={[
              {
                required: true,
                message: '请选择所属销售',
              },
            ]}
          >
            <StaffSelect
              labelInValue
              placeholder="请选择所属销售"
              request={userLikeName}
            />
          </Form.Item>
        ) : null}
        {type === 'distributorLevel' ? (
          <Form.Item
            label="折扣等级"
            name="distributorLevel"
            rules={[
              {
                required: true,
                message: '请选择折扣等级',
              },
            ]}
          >
            <Select
              placeholder="请选择折扣等级"
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              options={enumToOptions(DistributorLevelEnum)}
            />
          </Form.Item>
        ) : null}
      </Form>
    </Modal>
  );
};
