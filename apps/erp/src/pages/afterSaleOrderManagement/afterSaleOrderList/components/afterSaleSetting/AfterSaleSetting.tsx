/***
 * @description: 售后设置
 * @lastModify: 2025/1/6 19:09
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

const AfterSaleSettingPublish: React.FC<Props> = (props: Props) => {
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
        afterSaleAutoPush: Boolean(res?.data.afterSaleAutoPush),
        afterSaleProxyDeliveryAutoPush: Boolean(
          res.data?.afterSaleProxyDeliveryAutoPush,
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
            const { afterSaleProxyDeliveryAutoPush, afterSaleAutoPush } = res;
            const response = await setSysConfig({
              afterSaleProxyDeliveryAutoPush: Number(
                afterSaleProxyDeliveryAutoPush,
              ),
              afterSaleAutoPush: Number(afterSaleAutoPush),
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
          label="分销/代销售后自动推送供应商"
          name="afterSaleProxyDeliveryAutoPush"
          valuePropName="checked"
          className="mb-[0px] mt-[12px]"
        >
          <Switch />
        </Form.Item>
        <Typography.Text className="text-text-quaternary">
          开启后，分销/代销售后单创建后自动推送给供应商，只推送系统售后类型为换货、退货退款、拒收退货和补发的售后单。(针对分销/代销售后且对接的线上供应商生效)
        </Typography.Text>
        <Form.Item
          label="推送仓库为云仓时，自动推送云仓"
          name="afterSaleAutoPush"
          className="mb-[0px] mt-[12px]"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>
        <Typography.Text className="text-text-quaternary">
          开启后，售后单中的退货仓库为云仓时。自动推送给云仓，只推送退货物流单号非空的换货和退货退款、拒收退货售后单，并且换货会推送为退货退款类型。(针对普通、供销售后生效或分销/代销且对接的线下供应商生效)
        </Typography.Text>
      </Form>
    </Flex>
  );
};

export default AfterSaleSettingPublish;
