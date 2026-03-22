import React, { useMemo, useCallback, useState } from 'react';
import { Modal, Typography, msgWarn, ConfigForm, Form } from '@slt/base-ui';
import { type FormItemConfigDTO } from '@slt/base-ui';
import { FlagRadioGroup, type IOption } from '@/components/biz';
import type { CommonRecord } from '@slt/base-utils';
import {
  omsSaleOrderFlagModify,
  type AfterSaleOrderDetailDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { batchOperationConfirm, type BizTableRef } from '@slt/biz-ui';
import { AfterSaleOrderPermission } from '../../../permission';

const { Link } = Typography;

const UpdateFlagAndSellerRemark: React.FC<{
  tableRef: React.RefObject<BizTableRef<AfterSaleOrderDetailDTO>>;
}> = ({ tableRef }) => {
  const [form] = Form.useForm<{
    sellerFlag?: number | string;
    appendFlag: number;
    sellerWords: string;
  }>();
  // 选中的售后单
  const [selectedRows, setSelectedRows] = useState<CommonRecord[]>([]);
  const { mutate: confirmReceive, isMutating: confirmReceiveLoading } =
    useMutation(omsSaleOrderFlagModify);
  const handleBeforeTrigger = useCallback(() => {
    const rows = tableRef?.current?.getSelectedRows?.()?.selectedRows || [];
    if (!rows || rows.length === 0) {
      msgWarn('请选择订单');
      return false;
    }

    form?.setFieldsValue({
      appendFlag: 1,
      sellerFlag: '-1',
      sellerWords: '',
    });
    setSelectedRows(rows);
    return true;
  }, [tableRef, form]);
  const handleOk = useCallback(
    (close: () => void) => {
      void form?.validateFields().then(async (res) => {
        const { appendFlag, sellerFlag, sellerWords } = res;
        const response = await confirmReceive({
          ids: selectedRows?.map((item) => item?.saleOrderId as string),
          append: appendFlag,
          remark: sellerWords,
          ...(Number(sellerFlag) === -1
            ? {}
            : { sellerFlag: Number(sellerFlag) }),
        });
        if (response.success) {
          batchOperationConfirm({
            response: response,
            tableId: 'originalOrder',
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
    [selectedRows, confirmReceive, tableRef, form],
  );
  //留言备注旗帜
  const getMessageRemarksFlagConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'sellerFlag',
        formItemProps: {
          label: '旗帜',
          name: 'sellerFlag',
          className: '!mb-xs',
        },
        renderFormItem: () => (
          <FlagRadioGroup
            options={[
              { key: '-1', value: 'gray' },
              { key: '0', value: 'gray' },
              { key: '1', value: 'red' },
              { key: '2', value: 'orange' },
              { key: '3', value: 'green' },
              { key: '4', value: 'blue' },
              { key: '5', value: 'purple' },
            ]}
          />
        ),
      },
      {
        key: 'sellerWords',
        type: 'input',
        formItemProps: {
          label: '卖家备注',
          name: 'sellerWords',
        },
      },
      {
        key: 'appendFlag',
        type: 'radio',
        formItemProps: {
          label: '卖家备注更新方式',
          name: 'appendFlag',
        },
        fieldProps: {
          options: [
            {
              label: '追加',
              value: 1,
            },
            {
              label: '覆盖',
              value: 0,
            },
          ],
        },
      },
    ];
  }, []);
  return (
    <Modal
      type="edit"
      title="批量修改卖家备注/旗帜"
      size="l"
      trigger={
        <Link authId={AfterSaleOrderPermission.编辑}>修改卖家备注/旗帜</Link>
      }
      confirmLoading={confirmReceiveLoading}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
      okText="保存并上传旗帜和备注"
    >
      <Form
        autoFocusField
        form={form}
        id="orderAdd"
        labelAlign="right"
        className="h-full w-full p-base"
        labelWidth={88}
        labelCol={{
          span: 5,
        }}
      >
        <ConfigForm proportion={1} list={getMessageRemarksFlagConfig} />
      </Form>
    </Modal>
  );
};

export default UpdateFlagAndSellerRemark;
