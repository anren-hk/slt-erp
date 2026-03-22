import {
  AttachmentUpload,
  Button,
  Flex,
  Form,
  Input,
  Modal,
  msgInfo,
  msgSuccess,
  Typography,
  UploadOutlined,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { statementResetInvoice } from '@slt/services';
import { useState } from 'react';
import { StatementTypeEnum, type UploadInvoiceModalProps } from '../../types';
import { defaultEmptySelectMessage } from '@slt/utils';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import { useStatementDetailContextContext } from '../../utils/PageContext';
import { authIdsMap } from '@/constants/authIds';

type FieldType = {
  /** 发票单号 */
  invoiceNo?: string;
  /** 账单备注 */
  remark?: string;
  /** 发票附件 */
  invoiceAttachmentList?: UploadFile[];
};

/** 上传发票/附件/备注弹窗 */
export const UploadInvoiceModal = (props: UploadInvoiceModalProps) => {
  const {
    type,
    needIconTrigger = false,
    customTriggerContent,
    selectedId,
    initialValues,
    cb,
  } = props;

  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { setActiveKey, reload, handleCheckRemove } =
    useStatementDetailContextContext();

  const { mutate: mutateStatementResetInvoice, isMutating } = useMutation(
    statementResetInvoice,
  );

  const handleOpenModal = async () => {
    if (handleCheckRemove) {
      const isDelete = await handleCheckRemove();
      if (isDelete) {
        return;
      }
    }
    if (!selectedId) {
      msgInfo(defaultEmptySelectMessage);
    } else {
      setModalVisible(true);
    }
  };

  const handleUpload = async (values: FieldType) => {
    if (!selectedId) {
      return;
    }

    const { invoiceNo, invoiceAttachmentList } = values;
    if (invoiceNo?.includes('\n')) {
      const invoiceNoList = invoiceNo.split('\n');
      values.invoiceNo = invoiceNoList.join(';');
    }

    const attachmentUrl = invoiceAttachmentList
      ?.map((file) => `${file.name}-${file.url}`)
      .join(';');

    const res = await mutateStatementResetInvoice({
      id: selectedId,
      invoiceNo: values.invoiceNo,
      remark: values.remark,
      attachmentUrl,
    });
    if (res.success) {
      msgSuccess('操作成功');
      cb?.();
      setModalVisible(false);
      setActiveKey?.('billInfo');
      void reload?.();
    }
  };

  const handleClose = () => {
    setModalVisible(false);
    form.resetFields();
  };

  return (
    <Modal
      title="上传发票/附件/备注"
      type="edit"
      size="m"
      confirmLoading={isMutating}
      open={modalVisible}
      okText="保存"
      onOk={() => form.submit()}
      onCancel={handleClose}
      trigger={
        needIconTrigger ? (
          <Typography.Text
            className="cursor-pointer"
            onClick={handleOpenModal}
            authId={
              type === StatementTypeEnum.客户
                ? authIdsMap.clientStatement.upload
                : authIdsMap.supplierStatement.upload
            }
          >
            {customTriggerContent ? (
              customTriggerContent
            ) : (
              <>
                <UploadOutlined className="text-primary" />
                <Typography.Text className="ml-xxs text-primary">
                  上传
                </Typography.Text>
              </>
            )}
          </Typography.Text>
        ) : (
          <Button
            onClick={handleOpenModal}
            authId={
              type === StatementTypeEnum.客户
                ? authIdsMap.clientStatement.upload
                : authIdsMap.supplierStatement.upload
            }
          >
            上传发票/附件/备注
          </Button>
        )
      }
    >
      <Flex vertical>
        <Form
          enableUnsavedWarning={false}
          form={form}
          layout="vertical"
          onFinish={handleUpload}
          autoComplete="off"
          labelCol={{ span: 4 }}
          initialValues={initialValues}
        >
          <Form.Item label="发票单号" name="invoiceNo">
            <Input.TextArea
              rows={4}
              maxLength={250}
              placeholder="请填写发票号，支持填写多行发票数据，最大250字符"
            />
          </Form.Item>
          <Form.Item label="备注" name="remark">
            <Input.TextArea
              rows={4}
              maxLength={200}
              placeholder="请填写备注，限200字内"
            />
          </Form.Item>
          <Form.Item
            name="invoiceAttachmentList"
            label="发票附件"
            className="mb-0"
            rules={[
              {
                validator: (_, value: UploadFile[]) => {
                  if (!value) {
                    return Promise.resolve();
                  }

                  const hasNoSuccess = value.some((file) => {
                    return file.status !== UploadStatus.Done;
                  });
                  if (hasNoSuccess) {
                    return Promise.reject(new Error('存在附件没有上传成功'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
            validateTrigger={['onChange']}
          >
            <AttachmentUpload
              fileType={['pdf', 'image', 'word', 'excel']}
              maxCount={10}
              maxSingleSize={10}
              description="单文件≤10M，支持Word、Excel、PDF、PNG、JPG、JPEG格式，最多可上传10个附件"
            />
          </Form.Item>
        </Form>
      </Flex>
    </Modal>
  );
};
