/***
 * @description: 其他设置
 * @lastModify: 2025/12/18 17:09
 */
import React, { useEffect } from 'react';
import {
  Flex,
  Form,
  Typography,
  msgSuccess,
  Switch,
  type FormInstance,
} from '@slt/base-ui';
import {
  omsSaleOrderGetSystemConfig,
  omsSaleOrderSetSystemConfig,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { QueryAfterSaleBillSetting } from '../../../types';
import type { AfterSalesSettingProps } from './type';

type Props = {
  message?: string;
  title?: string;
  authId?: string;
  form: FormInstance<AfterSalesSettingProps>;
  cb?: () => void;
};

const OtherSetting: React.FC<Props> = (props: Props) => {
  const { form, cb } = props;
  const { mutate: getSysConfig, isMutating: isUpdating } = useMutation(
    omsSaleOrderGetSystemConfig,
  );
  const { mutate: setSysConfig } = useMutation(omsSaleOrderSetSystemConfig);

  const handleInit = async () => {
    const res = await getSysConfig({
      group: QueryAfterSaleBillSetting.售后订单,
    });

    if (res.success && res.data) {
      form.setFieldsValue({
        afterSaleRefundCompletedAutoConfirm: Boolean(
          res.data?.afterSaleRefundCompletedAutoConfirm,
        ),
        afterAmountCanGreaterThanOrderAmount: Boolean(
          res.data?.afterAmountCanGreaterThanOrderAmount,
        ),
      });
    }

    return true;
  };

  useEffect(() => {
    handleInit();
  }, []);

  return (
    <Flex className="h-full" vertical>
      <Form
        form={form}
        enableUnsavedWarning={false}
        labelWidth={200}
        labelAlign="left"
        onFinish={() => {
          void form.validateFields().then(async (res) => {
            const {
              afterSaleRefundCompletedAutoConfirm,
              afterAmountCanGreaterThanOrderAmount,
            } = res;
            const response = await setSysConfig({
              afterSaleRefundCompletedAutoConfirm: Number(
                afterSaleRefundCompletedAutoConfirm,
              ),
              afterAmountCanGreaterThanOrderAmount: Number(
                afterAmountCanGreaterThanOrderAmount,
              ),
              group: QueryAfterSaleBillSetting.售后订单,
            });
            if (response.success) {
              msgSuccess('售后设置成功');
              cb?.();
            }
          });
        }}
      >
        <Form.Item
          label="平台退款完成后，自动审核售后单"
          name="afterSaleRefundCompletedAutoConfirm"
          valuePropName="checked"
          className="mb-[0px] mt-[12px]"
        >
          <Switch />
        </Form.Item>
        <Typography.Text className="text-text-quaternary">
          开启后，针对退货退款、拒收退货、仅退款售后单，平台退款完成后，系统将自动审核
        </Typography.Text>
        <Form.Item
          label="允许售后金额超过订单金额"
          name="afterAmountCanGreaterThanOrderAmount"
          valuePropName="checked"
          className="mb-[0px] mt-[12px]"
        >
          <Switch />
        </Form.Item>
        <Typography.Text className="text-text-quaternary">
          开启后，售后的退款金额可以超过订单的收款金额
        </Typography.Text>
      </Form>
    </Flex>
  );
};

export default OtherSetting;
