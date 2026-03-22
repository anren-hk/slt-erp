import {
  Form,
  Input,
  Modal,
  msgWarn,
  Radio,
  type MenuProps,
  type ModalRef,
} from '@slt/base-ui';
import {
  batchOperationConfirm,
  DropdownButton,
  type BizTableRef,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  stockPlatformBillWriteCustomRemark,
  type StockPlatformBillStatisticsAmountParams,
  type StockPlatformBillWriteCustomRemarkParams,
} from '@slt/services';
import { useCallback, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { authIdsMap } from '@/constants/authIds';
import { usePlatformBillContext } from './context/PlatformBillContext';

type Props = {
  tableRef: React.RefObject<BizTableRef<any>>;
};

enum AppendFlag {
  Cover = 0,
  Append = 1,
}

export const BatchAddRemark = (props: Props) => {
  const { tableRef } = props;
  const { platformType, platformSubType } = usePlatformBillContext();

  const [addType, setAddType] = useState<string>('select');

  const modalRef = useRef<ModalRef>(null);

  const [form] = Form.useForm<{
    appendFlag: AppendFlag;
    remark: string;
  }>();

  const handleCancel = () => {
    form.resetFields();
    setAddType('select');
  };

  const handleOk = async (close: () => void) => {
    const values = await form.validateFields();
    const ids = tableRef?.current?.getSelectedRows()?.selectedRowKeys ?? [];
    const params: StockPlatformBillWriteCustomRemarkParams = {
      type: platformType,
      subType: platformSubType,
      append: values.appendFlag === AppendFlag.Append,
      content: values.remark,
    };
    if (addType === 'select') {
      params.ids = ids;
    } else {
      const requestParams =
        tableRef?.current?.getRequestParams() as StockPlatformBillStatisticsAmountParams;
      if (requestParams) {
        // 剔除分页参数
        const { page, pageSize, ...restParams } = requestParams;
        params.updateCustomRemarkQuery =
          restParams as StockPlatformBillStatisticsAmountParams;
      }
    }

    const res = await net.fetch(stockPlatformBillWriteCustomRemark(params));
    if (res.success) {
      batchOperationConfirm({
        response: res,
        tableId: 'platformOriginalBill',
        copyKey: 'recordNo',
        reload: tableRef?.current?.reload,
        successMsg: '添加备注成功',
        getTableColumns: () => [
          {
            title: '记录编号',
            key: 'recordNo',
            dataIndex: 'recordNo',
          },
          {
            title: '失败原因',
            key: 'message',
            dataIndex: 'message',
          },
        ],
      });
      close();
      handleCancel();
    }
  };

  const handleDropdownClick = useCallback<NonNullable<MenuProps['onClick']>>(
    ({ key }) => {
      setAddType(key);
      if (key === 'select') {
        // 判断是否有勾选，为勾选message提示
        const selectedRows =
          tableRef.current?.getSelectedRows()?.selectedRows ?? [];
        if (selectedRows.length === 0) {
          msgWarn('请先勾选数据');
          return;
        }
      }

      // 打开modal
      modalRef.current?.onOpen();
    },
    [tableRef, modalRef],
  );

  // 鼠标移入显示子操作按钮  对勾选数据、对查询数据，点击对勾选数据时，先校验是否勾选账单，没有阻止toast提示：请先勾选数据，有勾选则弹出弹窗
  return (
    <>
      <DropdownButton
        buttonText="批量添加自定义备注"
        overlayClassName={twMerge('ant-row-clickRowNotSave')}
        buttonProps={{ authId: authIdsMap.platformOriginalBill.batchAddRemark }}
        menu={{
          onClick: handleDropdownClick,
          items: [
            {
              authId: authIdsMap.platformOriginalBill.batchAddRemark,
              label: '对勾选数据',
              key: 'select',
            },
            {
              authId: authIdsMap.platformOriginalBill.batchAddRemark,
              label: '对查询数据',
              key: 'query',
            },
          ],
        }}
      />
      <Modal
        title="批量添加自定义备注"
        type="edit"
        size="m"
        onCancel={handleCancel}
        onOk={handleOk}
        ref={modalRef}
      >
        <Form
          enableUnsavedWarning={false}
          form={form}
          initialValues={{ appendFlag: AppendFlag.Append }}
        >
          {/* 已有备注 选择追加，覆盖 radioGroup 默认追加 */}
          <Form.Item label="已有备注" name="appendFlag">
            <Radio.Group>
              <Radio value={AppendFlag.Append}>追加</Radio>
              <Radio value={AppendFlag.Cover}>覆盖</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label=""
            name="remark"
            rules={[{ required: true, message: '请输入备注内容' }]}
          >
            <Input.TextArea
              showCount
              maxLength={200}
              rows={5}
              placeholder="请输入备注内容"
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
