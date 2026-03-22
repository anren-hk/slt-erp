import {
  Alert,
  Checkbox,
  DatePicker,
  Form,
  Input,
  message,
  Modal,
  Partition,
  Typography,
} from '@slt/base-ui';
import { defaultDateFormat, mobileRegexp } from '@slt/base-utils';
import { AreaCompact, type AddressCascaderRef } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import {
  BmsDistributionMallUpdateType,
  type BmsDistributionMallUpdateParams,
  type DistributionMallVO,
} from '@slt/services';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import {
  Fragment,
  useCallback,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { AddressRecognition } from '../addressRecognition/AddressRecognition';
import type { EditCoopModalFormData } from './types';

type Props = {
  mallInfo: DistributionMallVO | undefined;
  trigger: (showModal: () => void) => ReactElement;
  mutateDistributionMallUpdate: (
    params: BmsDistributionMallUpdateParams,
  ) => Promise<NetQueryDataType<boolean>>;
  reload?: () => Promise<unknown>;
};

/**
 * @description 编辑合作说明
 * @author anye
 * @date 2024-12-05
 */
export const EditCoopModal = (props: Props) => {
  const { mallInfo, trigger, mutateDistributionMallUpdate, reload } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const addressCascaderRef = useRef<AddressCascaderRef>(null);
  const [form] = Form.useForm<EditCoopModalFormData>();
  const enableAfterSale = Form.useWatch('afterSaleSupport', form);

  const echoData = useCallback(() => {
    const orderCutoffTime = mallInfo?.orderCutoffTime
      ? dayjs(mallInfo?.orderCutoffTime, defaultDateFormat.minute)
      : undefined;

    const values: EditCoopModalFormData = {
      precautionsBeforeCooperation: mallInfo?.precautionsBeforeCooperation,
      orderCutoffTime,
      orderCutoffExplanation: mallInfo?.orderCutoffExplanation,
      afterSaleSupport: !!mallInfo?.afterSaleSupport,
      afterSaleReceiverName: mallInfo?.afterSaleReceiverName,
      afterSaleReceiverMobile: mallInfo?.afterSaleReceiverMobile,
      afterSaleReceiverAddress: mallInfo?.afterSaleReceiverAddressIdList,
      afterSaleReceiverAddressDetail: mallInfo?.afterSaleReceiverAddressDetail,
      afterSaleLiabilityExplanation: mallInfo?.afterSaleLiabilityExplanation,
    };

    form.setFieldsValue(values);
  }, [
    form,
    mallInfo?.afterSaleLiabilityExplanation,
    mallInfo?.afterSaleReceiverAddressDetail,
    mallInfo?.afterSaleReceiverAddressIdList,
    mallInfo?.afterSaleReceiverMobile,
    mallInfo?.afterSaleReceiverName,
    mallInfo?.afterSaleSupport,
    mallInfo?.orderCutoffExplanation,
    mallInfo?.orderCutoffTime,
    mallInfo?.precautionsBeforeCooperation,
  ]);

  const showModal = useCallback(() => {
    setModalOpen(true);

    echoData();
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onFormFinish = useCallback(
    async (values: EditCoopModalFormData) => {
      const {
        orderCutoffTime,
        afterSaleSupport,
        afterSaleReceiverAddress,
        ...restValues
      } = values;

      setConfirmLoading(true);
      const { data } = await mutateDistributionMallUpdate({
        ...restValues,
        updateType: BmsDistributionMallUpdateType['修改合作说明'],
        afterSaleSupport: Number(afterSaleSupport),
        orderCutoffTime:
          orderCutoffTime?.format(defaultDateFormat.minute) || '',
        afterSaleReceiverAddressId: afterSaleReceiverAddress?.at(-1),
      });
      setConfirmLoading(false);

      if (data) {
        message.success('保存成功');
        reload?.();
        closeModal();
      }
    },
    [closeModal, mutateDistributionMallUpdate, reload],
  );

  return (
    <Fragment>
      {trigger(showModal)}

      <Modal
        open={modalOpen}
        type="edit"
        title="编辑合作说明"
        size="l"
        destroyOnClose
        confirmLoading={confirmLoading}
        okText="保存"
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        <div className="max-h-[650px] overflow-y-auto overflow-x-clip px-sm">
          <Alert
            className="mb-sm p-xs"
            type="info"
            message={
              <Typography.Text>
                合作说明的内容将在【选品市场】和【分销商城】中展示
              </Typography.Text>
            }
            description={
              <Typography.List
                listType="ordered"
                dataSource={[
                  '清晰的合作前须知和截单时间，能有效降低你与分销商的沟通成本',
                  '售后说明填写后，分销商售后单可自动匹配您的售后地址，再设置自动推售后单给您，可减少无信息件',
                ]}
              />
            }
          />

          <Form
            form={form}
            enableUnsavedWarning={false}
            labelWidth={75}
            onFinish={onFormFinish}
          >
            <Form.Item label="合作前须知" name="precautionsBeforeCooperation">
              <Input.TextArea maxLength={500} showCount autoSize />
            </Form.Item>

            <Form.Item label="截单时间" name="orderCutoffTime">
              <DatePicker picker="time" showSecond={false} />
            </Form.Item>

            <Form.Item
              label="截单说明"
              name="orderCutoffExplanation"
              extra={
                <Typography.Text className="text-description">
                  维护截单时间，
                  <Typography.Text className="text-warning">
                    截单前系统会提醒分销商及时推单
                  </Typography.Text>
                  ，为您发货预留足够时间
                </Typography.Text>
              }
            >
              <Input.TextArea maxLength={500} showCount autoSize />
            </Form.Item>

            <Form.Item
              className={twMerge(enableAfterSale && 'mb-0')}
              label="售后说明"
              name="afterSaleSupport"
              valuePropName="checked"
              initialValue={false}
            >
              <Checkbox>提供售后服务</Checkbox>
            </Form.Item>

            {enableAfterSale ? (
              <Partition
                className="mb-lg rounded-lg bg-fill-tertiary p-xs"
                title="同步给分销商的退货地址"
                level={5}
              >
                <Form.Item label=" " name="autoDetect">
                  <AddressRecognition
                    updateCallback={(data) => {
                      const addressIdList = data.address
                        .map((r) => r.value)
                        .filter((id) => !isNil(id));

                      form.setFieldsValue({
                        afterSaleReceiverName: data.name,
                        afterSaleReceiverMobile: data.phone,
                        afterSaleReceiverAddress: addressIdList as string[],
                        afterSaleReceiverAddressDetail: data?.detailAddress,
                      });
                      addressCascaderRef?.current?.onManualTriggerEcho(
                        addressIdList,
                      );
                    }}
                  />
                </Form.Item>

                <Form.Item
                  label="收货人姓名"
                  name="afterSaleReceiverName"
                  rules={[{ required: true }]}
                >
                  <Input maxLength={20} showCount />
                </Form.Item>

                <Form.Item
                  label="手机号"
                  name="afterSaleReceiverMobile"
                  rules={[
                    { required: true, message: '请输入手机号' },
                    {
                      pattern: mobileRegexp,
                      message: '请输入正确格式的手机号',
                    },
                  ]}
                >
                  <Input maxLength={11} showCount />
                </Form.Item>

                <Form.Item className="mb-0" label="收货地址" required>
                  <AreaCompact
                    addressName="afterSaleReceiverAddress"
                    addressCascaderRef={addressCascaderRef}
                    detailName="afterSaleReceiverAddressDetail"
                    rules={{
                      address: [
                        { required: true, message: '请选择收件人地址' },
                      ],
                      detail: [{ required: true, message: '请输入详细地址' }],
                    }}
                    detailNameLen={60}
                    labelInValue={false}
                  />
                </Form.Item>
              </Partition>
            ) : null}

            <Form.Item
              label="售后责任说明"
              name="afterSaleLiabilityExplanation"
            >
              <Input.TextArea maxLength={500} showCount autoSize />
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </Fragment>
  );
};
