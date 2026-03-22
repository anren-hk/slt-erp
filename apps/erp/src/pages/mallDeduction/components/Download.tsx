import { ApiSelect, Button, Form, Modal, msgInfo } from '@slt/base-ui';
import { basicMallDeductionDownload, basicQueryShopList } from '@slt/services';
import { net } from '@slt/net';
import { useState } from 'react';
import type { TTableType } from '../types';

interface DownloadBtnProps {
  tableRef: TTableType;
}

function DownloadBtn(props: DownloadBtnProps) {
  const { tableRef } = props;
  const [form] = Form.useForm<{ id: string }>();
  const [isShowModal, setIsShowModal] = useState<boolean>(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const handleClickOk = async () => {
    const { id } = form.getFieldsValue();
    if (!id) {
      msgInfo('请选择店铺');
      return;
    }

    setConfirmLoading(true);
    const res = await net.fetch(basicMallDeductionDownload(id));
    if (res.code === 200) {
      setConfirmLoading(false);
      setIsShowModal(false);
      tableRef.current?.reload();
    } else {
      setConfirmLoading(false);
    }

    form.resetFields();
  };

  const handleClickCancel = () => {
    form.resetFields();
    setIsShowModal(false);
  };
  return (
    <Modal
      type="edit"
      open={isShowModal}
      size="s"
      title="下载店铺类目"
      trigger={
        <Button type="primary" onClick={() => setIsShowModal(true)}>
          下载店铺类目
        </Button>
      }
      onOk={handleClickOk}
      confirmLoading={confirmLoading}
      okText="下载"
      onCancel={handleClickCancel}
    >
      <Form
        name="batchModifyPrice"
        form={form}
        labelWidth={70}
        enableUnsavedWarning={false}
      >
        <Form.Item className="w-3/4" label="选择店铺" name="id">
          <ApiSelect
            placeholder="请选择店铺"
            request={basicQueryShopList}
            params={{
              extStatus: 1,
            }}
            manual
            fieldNames={{
              label: 'shopName',
              value: 'id',
              searchKey: 'shopName',
            }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default DownloadBtn;
