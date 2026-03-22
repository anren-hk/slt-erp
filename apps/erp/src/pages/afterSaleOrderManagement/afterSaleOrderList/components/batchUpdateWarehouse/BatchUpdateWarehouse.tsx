import { ConfigForm, Form, Modal, msgWarn, Typography } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMemo, useCallback } from 'react';

import { omsAfterSalesUpdateWarehouse } from '@slt/services';
import { batchOperationConfirm } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';

import { useMutation } from '@slt/net-query';
export interface IBatchUpdateWarehouseProps<T extends CommonRecord> {
  tableRef: React.RefObject<BizTableRef<T>>;
}

export const BatchUpdateWarehouse = <T extends CommonRecord>(
  props: IBatchUpdateWarehouseProps<T>,
) => {
  const { tableRef } = props;
  const { mutate: updateWarehouse, isMutating } = useMutation(
    omsAfterSalesUpdateWarehouse,
  );
  const [form] = Form.useForm<{ refundWarehouseId?: string }>();
  const formConfig = useMemo(() => {
    return [
      {
        key: 'refundWarehouseId',
        type: 'warehouseTableSelect',
        fieldProps: {
          allowClear: false,
          labelInValue: false,
          params: {
            permission: false,
            enable: true,
          },
          needLimitWidth: true,
        },
        formItemProps: {
          label: '退货仓库',
          name: 'refundWarehouseId',
          rules: [{ required: true, message: '请选择退货仓库' }],
        },
      },
    ];
  }, []);

  const handleOk = useCallback(
    (close: () => void) => {
      void form?.validateFields()?.then(async (res) => {
        const rowKeys = tableRef?.current?.getSelectedRows()?.selectedRowKeys;
        const response = await updateWarehouse({
          afterSaleOrderIdList: rowKeys,
          refundWarehouseId: res?.refundWarehouseId,
        });
        if (response.success) {
          batchOperationConfirm({
            response: response,
            tableId: 'updateWarehouseId',
            copyKey: 'key',
            reload: tableRef?.current?.reload,
            getTableColumns: () => [
              {
                title: '售后订单号',
                key: 'key',
                dataIndex: 'key',
                width: '40%',
              },
              {
                title: '失败原因',
                key: 'failReason',
                dataIndex: 'failReason',
                width: '50%',
              },
            ],
          });
          close();
        }
      });
    },
    [form, tableRef, updateWarehouse],
  );
  return (
    <Modal
      type="edit"
      trigger={<Typography.Text>修改退货仓库</Typography.Text>}
      title="批量修改退货仓库"
      className="w-full"
      onOk={handleOk}
      confirmLoading={isMutating}
      onBeforeTrigger={() => {
        const selectRowKeys =
          tableRef?.current?.getSelectedRows()?.selectedRowKeys;
        if (!selectRowKeys?.length) {
          msgWarn('请选择售后单');
          return false;
        }

        form?.resetFields();
        return true;
      }}
    >
      <Form
        id="afterSaleBillBatchUpdateWarehouse"
        form={form}
        className="w-full overflow-hidden"
        enableUnsavedWarning
      >
        <ConfigForm list={formConfig} proportion={1} />
      </Form>
    </Modal>
  );
};
