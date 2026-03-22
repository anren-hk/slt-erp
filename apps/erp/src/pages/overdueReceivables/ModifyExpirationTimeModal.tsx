import { useTopScrollMessage } from '@/hooks/bizHooks';
import {
  Button,
  DatePicker,
  Form,
  Modal,
  msgInfo,
  Typography,
} from '@slt/base-ui';
import { formatDateAndTime } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  basicExpiredModifyUpdate,
  type ResponseExpiredData,
} from '@slt/services';
import dayjs from 'dayjs';
import { useState } from 'react';

interface Props {
  tableRef: React.RefObject<BizTableRef<ResponseExpiredData>>;
}

function ModifyExpirationTimeModal(props: Props) {
  const { tableRef } = props;
  const [form] = Form.useForm<{ expiredTime: string }>();
  const [isShowModal, setIsShowModal] = useState(false);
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

    Modal.confirm({
      title: '提示',
      icon: null,
      content: (
        <Typography.Text type="secondary">
          修改到期时间后，单据未超期则会从列表移除，可到应收账款汇总中查看此单据。
        </Typography.Text>
      ),
      onOk: () => {
        setIsShowModal(true);
      },
    });
  };

  const handleClickOk = async () => {
    await form.validateFields();

    if (!tableRef?.current) {
      return;
    }

    const selectedRowKeys = tableRef.current.getSelectedRows().selectedRowKeys;
    const { expiredTime } = form.getFieldsValue();

    const res = await net.fetch(
      basicExpiredModifyUpdate({
        ids: selectedRowKeys,
        expiredTime: formatDateAndTime(expiredTime, 'YMDEnd'),
      }),
    );
    if (res.code === 200) {
      setIsShowModal(false);
      tableRef.current?.reload();
      void refreshScrollMessage({ delay: true });
    }

    form.resetFields();
  };
  return (
    <Modal
      type="edit"
      title="批量修改到期时间"
      open={isShowModal}
      onCancel={() => setIsShowModal(false)}
      onOk={handleClickOk}
      trigger={
        <Button onClick={handleUpdateExpiredTime} authId="813">
          批量修改到期时间
        </Button>
      }
    >
      <Form
        name="batchModifyPrice"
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
  );
}

export default ModifyExpirationTimeModal;
