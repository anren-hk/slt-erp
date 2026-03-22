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
import type { SampleSendModalProps } from '../../types';
import { useMutation } from '@slt/net-query';
import {
  printingBillDeliveryRecordCreate,
  printingBillQuery,
} from '@slt/services';
import { useEffect, useState } from 'react';
import { getSampleDeliveryConfigs } from '../../utils/formConfig';
import dayjs from 'dayjs';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import type { CommonSelectEnumString } from '@slt/utils';
import { getFileTypeNumber } from '../../utils/fileTypeAbout';

interface SampleSendFormItems {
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

/** 样书发货弹窗 */
export const SampleSendModal = (props: SampleSendModalProps) => {
  const { record, cb, isBtn } = props;

  const [modalVisible, setModalVisible] = useState(false);
  const [addressList, setAddressList] = useState<CommonSelectEnumString[]>([]);
  const [form] = Form.useForm();

  const { mutate: mutateSampleSend, isMutating } = useMutation(
    printingBillDeliveryRecordCreate,
  );
  // NOTE：后端要求从详情接口获取地址级联信息
  const { mutate: mutateBillQueryAddress } = useMutation(printingBillQuery);

  const handleQuotedPrice: FormProps<SampleSendFormItems>['onFinish'] = async (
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
    } = values;

    const res = await mutateSampleSend({
      type: 1,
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
    if (modalVisible) {
      mutateBillQueryAddress({ id: record.id }).then((res) => {
        if (res.success && res.data) {
          const {
            receiverName,
            mobile,
            phone,
            detailAddress,
            cascadeNodeList,
          } = res.data;
          const addressInfo = cascadeNodeList
            ?.map((item) => item.label)
            .join(' ');
          const options = [
            {
              label: `${receiverName} ${mobile} ${phone} ${addressInfo} ${detailAddress}`,
              value: record.id,
            },
          ];

          setAddressList(options);
        }
      });
    }
  }, [modalVisible, mutateBillQueryAddress, form, record.id]);

  return (
    <Modal
      title="样书发货"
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
            authId={{ authId: '2231', authType: 'hidden' }}
          >
            样书发货
          </Button>
        ) : (
          <Typography.Link onClick={() => setModalVisible(true)} authId="2231">
            样书发货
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
            sampleSendAddress: record.id,
            deliveryTime: dayjs(),
            qty: record.sampleQty,
          }}
        >
          <ConfigForm
            proportion={3}
            isShowAll
            list={getSampleDeliveryConfigs(addressList)}
          />
          <Form.Item
            label="样书发货附件"
            name="attachmentList"
            className="pl-xs"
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
