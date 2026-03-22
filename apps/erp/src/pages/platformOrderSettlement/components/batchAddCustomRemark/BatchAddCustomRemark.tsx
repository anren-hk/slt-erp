import {
  Form,
  Input,
  Modal,
  msgInfo,
  Radio,
  type ModalRef,
} from '@slt/base-ui';
import { batchOperationConfirm, DropdownButton } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  stockPlatformStatementWriteCustomRemark,
  type PlatformStatementWriteCustomRemarkParams,
} from '@slt/services';
import { useCallback, useRef, useState } from 'react';
import {
  AppendFlagEnum,
  type AddRemarkFormValues,
  type AddRemarkOperateType,
  type BatchAddCustomRemarkProps,
} from './BatchAddCustomRemark.type';
import { authIdsMap } from '@/constants/authIds';

/** 添加自定义备注 */
export const BatchAddCustomRemark = (props: BatchAddCustomRemarkProps) => {
  const { tableRef } = props;
  const modalRef = useRef<ModalRef>(null);

  const [form] = Form.useForm<AddRemarkFormValues>();

  const [addType, setAddType] = useState<AddRemarkOperateType>();

  const { mutate: addRemarkAsync, isMutating: loading } = useMutation(
    stockPlatformStatementWriteCustomRemark,
  );

  const handleDropdownClick = useCallback(
    (key: string) => {
      setAddType(key as AddRemarkOperateType);
      if (key === 'select') {
        // 判断是否有勾选，为勾选message提示
        const ids = tableRef.current?.getSelectedRows()?.selectedRowKeys ?? [];
        if (!ids.length) {
          msgInfo('请先勾选数据');
          return;
        }
      }

      modalRef.current?.onOpen();
    },
    [tableRef],
  );

  const handleCancel = useCallback(() => {
    form.resetFields();
    setAddType(undefined);
  }, [form]);

  const handleFinish = useCallback(
    async (values: AddRemarkFormValues) => {
      const ids = tableRef?.current?.getSelectedRows()?.selectedRowKeys ?? [];
      const params: PlatformStatementWriteCustomRemarkParams = {
        append: values.appendFlag === AppendFlagEnum.Append,
        content: values.remark,
        updateType: Number(addType === 'query'),
      };
      if (addType === 'select') {
        // 勾选数据添加备注
        params.ids = ids;
      } else {
        const searchParams = tableRef?.current?.getRequestParams();
        if (searchParams) {
          const { page, pageSize, ...restParams } = searchParams;
          params.param = restParams;
        }
      }

      const res = await addRemarkAsync(params);
      if (res.success) {
        batchOperationConfirm({
          response: res,
          tableId: '1766659993366',
          copyKey: 'recordNo',
          successMsg: '添加备注成功',
          reload: tableRef?.current?.reload,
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
        modalRef.current?.onClose();
        handleCancel();
      }
    },
    [addRemarkAsync, addType, handleCancel, tableRef],
  );

  return (
    <>
      <DropdownButton
        buttonText="添加备注"
        buttonProps={{ authId: authIdsMap.platformOrderSettlement.addRemark }}
        menu={{
          items: [
            {
              key: 'select',
              label: '对勾选数据',
              authId: authIdsMap.platformOrderSettlement.addRemark,
            },
            {
              key: 'query',
              label: '对查询数据',
              authId: authIdsMap.platformOrderSettlement.addRemark,
            },
          ],
          onClick: ({ key }) => handleDropdownClick(key),
        }}
      />
      <Modal
        title="批量添加自定义备注"
        type="edit"
        size="m"
        ref={modalRef}
        confirmLoading={loading}
        onOk={() => form.submit()}
        onCancel={handleCancel}
      >
        <Form
          enableUnsavedWarning={false}
          form={form}
          initialValues={{ appendFlag: AppendFlagEnum.Append }}
          onFinish={handleFinish}
        >
          <Form.Item label="已有备注" name="appendFlag">
            <Radio.Group>
              <Radio value={AppendFlagEnum.Append}>追加</Radio>
              <Radio value={AppendFlagEnum.Cover}>覆盖</Radio>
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
