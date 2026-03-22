import { useTopScrollMessage } from '@/hooks/bizHooks';
import { DatePicker, Form, Modal, msgInfo, Typography } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import type { YTRequest } from '@slt/net';
import { useMutation } from '@slt/net-query';
import dayjs from 'dayjs';
import { useState } from 'react';

const { Text } = Typography;

interface Props<T extends CommonRecord> {
  /** 泛型参数，支持传入不同的表格类型 */
  tableRef: React.RefObject<BizTableRef<T>>;
  /** 更新操作的函数 */
  updateFunc: (params: {
    idList: string[];
    settlementTime?: string;
  }) => YTRequest<{
    success: string;
    failList?: { no: string; errorMsg: string }[];
  }>;
}

export const ModifyExpirationTimeModal = <T extends CommonRecord>({
  tableRef,
  updateFunc,
}: Props<T>) => {
  const [form] = Form.useForm<{ expiredTime: string }>();
  const [isShowModal, setIsShowModal] = useState(false);
  const { mutate: muteUpdateFunc } = useMutation(updateFunc);
  const { refreshScrollMessage } = useTopScrollMessage();

  const handleUpdateExpiredTime = () => {
    if (!tableRef?.current) {
      return;
    }

    const selectedRowKeys = tableRef.current.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys.length) {
      msgInfo('请至少选择一条单据');
      return;
    }

    setIsShowModal(true);
  };

  const handleClickOk = async () => {
    await form.validateFields();

    if (!tableRef?.current) {
      return;
    }

    const selectedRowKeys = tableRef.current.getSelectedRows().selectedRowKeys;
    const { expiredTime } = form.getFieldsValue();

    const res = await muteUpdateFunc({
      idList: selectedRowKeys,
      settlementTime: formatDateAndTime(expiredTime, 'YMDEnd'),
    });

    if (res.success) {
      setIsShowModal(false);
      tableRef.current?.reload();
      refreshScrollMessage({ delay: true });

      const { failList = [] } = res.data || {};
      const uniqueErrorMsgs = Array.from(
        new Set(failList.map((v) => v.errorMsg)),
      );
      // 需要提示语
      if (failList?.length) {
        Modal.info({
          title: '提示',
          content: (
            <>
              {uniqueErrorMsgs.map((errorMsg, index) => (
                <div key={index}>
                  {index + 1}、{errorMsg}
                </div>
              ))}
            </>
          ),
        });
      }
    }

    form.resetFields();
  };

  return (
    <>
      {/* 触发 Modal 的按钮 */}
      <Text onClick={handleUpdateExpiredTime}>修改到期时间</Text>

      {/* 当 isShowModal 为 true 时，显示 Modal */}
      {isShowModal ? (
        <Modal
          type="edit"
          title="批量修改到期时间"
          open={isShowModal}
          onCancel={() => setIsShowModal(false)} // 关闭 Modal
          onOk={handleClickOk}
        >
          <Form
            name="batchModify"
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 14 }}
            form={form}
            enableUnsavedWarning={false}
          >
            <Form.Item
              label="到期时间"
              name="expiredTime"
              rules={[{ required: true, message: '请选择到期时间' }]}
            >
              <DatePicker
                className="w-full"
                allowClear={false}
                minDate={dayjs('1990')}
              />
            </Form.Item>
          </Form>
        </Modal>
      ) : null}
    </>
  );
};

export default ModifyExpirationTimeModal;
