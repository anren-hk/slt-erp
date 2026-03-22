import {
  AttachmentUpload,
  Button,
  ConfigForm,
  Flex,
  Form,
  Modal,
  msgSuccess,
  Typography,
  type FormProps,
} from '@slt/base-ui';
import type { QuotationModalProps } from '../../types';
import { useMutation } from '@slt/net-query';
import {
  printingBillOfferCreate,
  printingBillOfferQueryLast,
  type AttachmentBO,
  type CommonDateType,
} from '@slt/services';
import { useEffect, useState } from 'react';
import { getQuotationInfoConfigs } from '../../utils/formConfig';
import dayjs from 'dayjs';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import {
  getFileTypeByNumber,
  getFileTypeNumber,
} from '../../utils/fileTypeAbout';

interface QuotationFormItems {
  orderOfferPrice: number;
  actualSalePrice: number;
  predictDeliveryTime: CommonDateType;
  explain: string;
  attachmentList: UploadFile[];
}

/** 报价/修改报价弹窗 */
export const QuotationModal = (props: QuotationModalProps) => {
  const { billId, record, cb, isBtn } = props;

  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm<QuotationFormItems>();
  const [orderOfferPriceValue, setOrderOfferPriceValue] = useState<
    number | undefined
  >();
  const actualSalePrice = Form.useWatch('actualSalePrice', form);

  const { mutate: mutateQuotedPrice, isMutating } = useMutation(
    printingBillOfferCreate,
  );
  const { mutate: mutatePrintingBillOfferQueryLast } = useMutation(
    printingBillOfferQueryLast,
  );

  const handleQuotedPrice: FormProps<QuotationFormItems>['onFinish'] = async (
    values,
  ) => {
    const {
      orderOfferPrice,
      actualSalePrice,
      predictDeliveryTime,
      explain,
      attachmentList,
    } = values;

    const res = await mutateQuotedPrice({
      billId: record.id,
      orderOfferPrice,
      actualSalePrice,
      predictDeliveryTime: dayjs(predictDeliveryTime).format(
        'YYYY-MM-DD 00:00:00',
      ),
      explain,
      attachmentList: attachmentList?.map((item) => ({
        fileName: item.name,
        fileUrl: item.url,
        fileType: getFileTypeNumber(item),
      })),
    });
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
    if (record.id && modalVisible) {
      mutatePrintingBillOfferQueryLast({ billId: record.id }).then((res) => {
        if (res.success && res.data) {
          const {
            orderOfferPrice,
            actualSalePrice,
            predictDeliveryTime,
            explain,
            attachmentList,
          } = res.data;
          form.setFieldsValue({
            orderOfferPrice,
            actualSalePrice,
            predictDeliveryTime: dayjs(predictDeliveryTime),
            explain,
            attachmentList: attachmentList?.map((item, index) => ({
              uid: index + '',
              name: item.fileName,
              url: item.fileUrl,
              status: UploadStatus.Done,
              type: getFileTypeByNumber(item.fileType) || '',
            })),
          });
        }
      });
    }
  }, [billId, modalVisible, form, mutatePrintingBillOfferQueryLast, record.id]);

  useEffect(() => {
    if (orderOfferPriceValue && actualSalePrice === undefined) {
      form.setFieldValue('actualSalePrice', orderOfferPriceValue);
    }
  }, [orderOfferPriceValue, form, actualSalePrice]);

  return (
    <Modal
      title={billId ? '修改报价' : '报价'}
      type="edit"
      size="xl"
      confirmLoading={isMutating}
      open={modalVisible}
      onOk={() => form.submit()}
      onCancel={handleCancel}
      classNames={{
        body: 'overflow-x-hidden',
      }}
      trigger={
        isBtn ? (
          <Button
            type="primary"
            size="large"
            onClick={() => setModalVisible(true)}
            authId={{ authId: '2230', authType: 'hidden' }}
          >
            {billId ? '修改报价' : '报价'}
          </Button>
        ) : (
          <Typography.Link onClick={() => setModalVisible(true)} authId="2230">
            {billId ? '修改报价' : '报价'}
          </Typography.Link>
        )
      }
    >
      <Flex vertical>
        <Form
          enableUnsavedWarning={false}
          form={form}
          onFinish={handleQuotedPrice}
          autoComplete="off"
        >
          <ConfigForm
            proportion={3}
            isShowAll
            list={getQuotationInfoConfigs({
              form,
              setOrderOfferPriceValue,
            })}
          />
          <Form.Item
            label="报价附件"
            name="attachmentList"
            className="mb-0 pl-[10px]"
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
          >
            <AttachmentUpload maxCount={10} />
          </Form.Item>
        </Form>
      </Flex>
    </Modal>
  );
};
