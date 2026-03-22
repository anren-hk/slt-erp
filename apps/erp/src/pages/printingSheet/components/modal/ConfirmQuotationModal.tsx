import {
  Button,
  ConfigForm,
  Flex,
  Form,
  FullSpin,
  Modal,
  msgSuccess,
  Partition,
  Typography,
} from '@slt/base-ui';
import type { CloseApplyModalProps } from '../../types';
import { useMutation } from '@slt/net-query';
import {
  printingBillOfferConfirm,
  printingBillOfferQueryLast,
  printingBillOfferReject,
} from '@slt/services';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import {
  getConfirmQuotationInfoConfigs,
  getConfirmQuotationResultConfigs,
} from '../../utils/formConfig';
import { UploadStatus } from '@slt/upload-core';
import { getFileTypeByNumber } from '../../utils/fileTypeAbout';

/** 确认报价弹窗 */
export const ConfirmQuotationModal = (props: CloseApplyModalProps) => {
  const { record, cb, isBtn } = props;

  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const confirmResult = Form.useWatch<number>('confirmResult', form);
  const orderOfferPrice = Form.useWatch<number>('orderOfferPrice', form);

  const { mutate: mutatePrintingBillOfferQueryLast, isMutating: isLoading } =
    useMutation(printingBillOfferQueryLast);
  const { mutate: mutateConfirmQuotation, isMutating: confirmIsMutating } =
    useMutation(printingBillOfferConfirm);
  const { mutate: mutateRejectQuotation, isMutating: rejectIsMutating } =
    useMutation(printingBillOfferReject);

  const confirmQuotation = async (values: {
    actualSalePrice?: number;
    rejectReason?: string;
    /** 1、接受；2、拒绝 */
    confirmResult: number;
  }) => {
    const { actualSalePrice, rejectReason, confirmResult } = values;
    let res;

    if (confirmResult === 1) {
      res = await mutateConfirmQuotation({
        billId: record.id,
        actualSalePrice: actualSalePrice || 0,
      });
    } else {
      res = await mutateRejectQuotation({
        billId: record.id,
        rejectReason: rejectReason || '',
      });
    }
    if (res.success) {
      msgSuccess('操作成功');
      cb?.();
      setModalVisible(false);
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
    form.resetFields();
  };

  useEffect(() => {
    if (!modalVisible) {
      return;
    }

    mutatePrintingBillOfferQueryLast({ billId: record.id }).then((res) => {
      if (res.success && res.data) {
        const {
          orderOfferPrice,
          predictDeliveryTime,
          explain,
          attachmentList,
        } = res.data;
        const newPredictDeliveryTime = dayjs(predictDeliveryTime);
        const newAttachmentList = attachmentList?.map((item, index) => ({
          uid: index + '',
          name: item.fileName,
          url: item.fileUrl,
          status: UploadStatus.Done,
          type: getFileTypeByNumber(item.fileType) || '',
        }));

        form.setFieldsValue({
          orderOfferPrice,
          predictDeliveryTime: newPredictDeliveryTime,
          explain,
          attachmentList: newAttachmentList,
        });
      }
    });
  }, [form, mutatePrintingBillOfferQueryLast, record.id, modalVisible]);

  useEffect(() => {
    if (orderOfferPrice) {
      form.setFieldValue('actualSalePrice', orderOfferPrice);
    }
  }, [orderOfferPrice, form]);

  return (
    <Modal
      title="确认报价"
      type="edit"
      size="xl"
      confirmLoading={
        confirmResult === 1 ? confirmIsMutating : rejectIsMutating
      }
      open={modalVisible}
      onOk={() => form.submit()}
      onCancel={handleCancel}
      trigger={
        isBtn ? (
          <Button
            type="primary"
            size="large"
            onClick={() => setModalVisible(true)}
            authId={{ authId: '2224', authType: 'hidden' }}
          >
            确认报价
          </Button>
        ) : (
          <Typography.Link onClick={() => setModalVisible(true)} authId="2224">
            确认报价
          </Typography.Link>
        )
      }
    >
      <Flex vertical>
        <FullSpin spinning={isLoading} />
        <Form
          enableUnsavedWarning={false}
          form={form}
          onFinish={confirmQuotation}
          autoComplete="off"
          initialValues={{
            confirmResult: 1,
          }}
        >
          <Partition title="印刷厂报价信息">
            <ConfigForm
              proportion={2}
              isShowAll
              list={getConfirmQuotationInfoConfigs()}
            />
          </Partition>
          <Partition title="确认报价结果" className="pt-0">
            <ConfigForm
              proportion={1}
              isShowAll
              list={getConfirmQuotationResultConfigs({ confirmResult })}
            />
          </Partition>
        </Form>
      </Flex>
    </Modal>
  );
};
