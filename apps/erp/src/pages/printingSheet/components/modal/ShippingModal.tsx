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
import type { ShippingModalProps } from '../../types';
import { useMutation } from '@slt/net-query';
import {
  printingBillDeliveryRecordCreate,
  printingBillQueryAddressDetailList,
} from '@slt/services';
import { useEffect, useState } from 'react';
import { getDeliveryConfigs } from '../../utils/formConfig';
import dayjs from 'dayjs';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import type { CommonSelectEnumString } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import { getFileTypeNumber } from '../../utils/fileTypeAbout';

interface ShippingFormItems {
  /** 发货地址 */
  printingAddressDetailId: string;
  /** 发货日期 */

  deliveryTime: dayjs.Dayjs;
  /** 本次发货数量 */
  qty: number;
  /** 物流公司 */
  logisticsName: string;
  /** 物流单号 */
  logisticsNo: string;
  /** 预计到货时间 */
  predictDeliveryTime: dayjs.Dayjs;
  /** 发货备注 */
  remark: string;
  /** 发货附件 */
  attachmentList: UploadFile[];
}

/** 发货弹窗 */
export const ShippingModal = (props: ShippingModalProps) => {
  const { record, cb, isBtn } = props;

  const [modalVisible, setModalVisible] = useState(false);
  const [addressList, setAddressList] = useState<
    (CommonSelectEnumString & { item: CommonRecord })[]
  >([]);
  const [form] = Form.useForm<CommonRecord>();
  const qty = Form.useWatch('qty', form);
  const waitReceivedQty = Form.useWatch('waitReceivedQty', form);

  const { mutate: mutateShipping, isMutating } = useMutation(
    printingBillDeliveryRecordCreate,
  );
  const { mutate: mutateBillQueryAddress } = useMutation(
    printingBillQueryAddressDetailList,
  );

  const handleQuotedPrice: FormProps<ShippingFormItems>['onFinish'] = async (
    values,
  ) => {
    const {
      deliveryTime,
      qty,
      logisticsName,
      logisticsNo,
      predictDeliveryTime,
      remark,
      attachmentList,
      printingAddressDetailId,
    } = values;

    const res = await mutateShipping({
      type: 2,
      billId: record.id,
      deliveryTime: dayjs(deliveryTime).format('YYYY-MM-DD 00:00:00'),
      qty,
      logisticsName,
      logisticsNo,
      predictDeliveryTime: predictDeliveryTime
        ? dayjs(predictDeliveryTime).format('YYYY-MM-DD 00:00:00')
        : predictDeliveryTime,
      remark,
      attachmentList: attachmentList?.map((item) => ({
        fileName: item.name,
        fileUrl: item.url,
        fileType: getFileTypeNumber(item),
      })),
      printingAddressDetailId,
    });
    if (res.success) {
      msgSuccess('操作成功');
      cb?.();
      setModalVisible(false);
      form.resetFields();
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
    form.resetFields();
  };

  useEffect(() => {
    if (modalVisible) {
      mutateBillQueryAddress({ billId: record.id }).then((res) => {
        if (res.success && res.data) {
          const options = res.data.map((item) => {
            const { contact, mobile, cascadeNodeList, detailAddress, id } =
              item;
            const addressInfo = cascadeNodeList
              ?.map((item) => item.label)
              .join(' ');

            return {
              label: `${contact} ${mobile} ${addressInfo} ${detailAddress}`,
              value: id,
              item: item,
            };
          });
          setAddressList(options);
        }
      });
    }
  }, [modalVisible, mutateBillQueryAddress, form, record.id]);

  useEffect(() => {
    if (addressList && addressList.length > 0) {
      form.setFieldsValue({
        printingAddressDetailId: addressList?.[0]?.value,
        deliveryQty: addressList[0]?.item?.qty,
        receivedQty: addressList[0]?.item?.receivedQty,
        waitReceivedQty: addressList[0]?.item?.waitReceivedQty,
      });
    }
  }, [addressList, form]);

  useEffect(() => {
    if (!qty && Number(waitReceivedQty) >= 0) {
      form.setFieldsValue({ qty: waitReceivedQty });
    }
  }, [form, waitReceivedQty]);

  return (
    <Modal
      title="发货"
      type="edit"
      size="xl"
      classNames={{
        body: 'overflow-x-hidden',
      }}
      confirmLoading={isMutating}
      open={modalVisible}
      onOk={() => form.submit()}
      onCancel={handleCancel}
      trigger={
        isBtn ? (
          <Button
            type="primary"
            size="large"
            onClick={() => setModalVisible(true)}
            authId={{ authId: '2232', authType: 'hidden' }}
          >
            发货
          </Button>
        ) : (
          <Typography.Link onClick={() => setModalVisible(true)} authId="2232">
            发货
          </Typography.Link>
        )
      }
    >
      <Flex vertical>
        <Form
          enableUnsavedWarning={false}
          form={form}
          onFinish={handleQuotedPrice}
          initialValues={{
            deliveryDate: dayjs(),
          }}
        >
          <ConfigForm
            proportion={3}
            isShowAll
            list={getDeliveryConfigs({
              addressOptions: addressList,
              form,
            })}
          />
          <Form.Item
            label="发货附件"
            name="attachmentList"
            className="pl-lg"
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
