/***
 * @description: 售后设置
 * @lastModify: 2025/8/30 15:09
 */
import React, { useEffect } from 'react';
import {
  Flex,
  Form,
  msgSuccess,
  Switch,
  Select,
  Input,
  Tag,
  type FormInstance,
} from '@slt/base-ui';
import {
  omsSaleOrderGetSystemConfig,
  omsSaleOrderSetSystemConfig,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { FlagRadioGroup } from '@/components/biz';
import { QueryAfterSaleBillSetting } from '../../../types';
import type { AfterSalesSettingProps } from './type';

type Props = {
  authId?: string;
  form: FormInstance<AfterSalesSettingProps>;
  cb?: () => void;
};

const AutoUploadRemark: React.FC<Props> = (props: Props) => {
  const { form, cb } = props;
  const { mutate: getSysConfig, isMutating: isUpdating } = useMutation(
    omsSaleOrderGetSystemConfig,
  );
  const { mutate: setSysConfig } = useMutation(omsSaleOrderSetSystemConfig);

  const templateVar = [
    '退货物流单号',
    '操作人',
    '规格编码*数量',
    '当前日期',
    '当前日期(年月日)',
    '换行符',
    '售后备注',
  ];
  const postTemplateVar = [
    '寄出物流公司',
    '寄出物流单号',
    '规格编码*数量',
    '当前日期',
    '当前日期(年月日)',
    '换行符',
    '售后备注',
    '内部订单号',
  ];

  const handleInit = async () => {
    const res = await getSysConfig({
      group: QueryAfterSaleBillSetting.售后订单备注旗帜,
    });

    if (res.success && res.data) {
      const { afterSaleAutoPush, afterSaleProxyDeliveryAutoPush, ...rest } =
        res.data || {};
      void afterSaleAutoPush;
      void afterSaleProxyDeliveryAutoPush;
      form.setFieldsValue({
        ...rest,
        afterSaleGenSaleNode: res.data.afterSaleGenSaleNode || 1,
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
        onFinish={() => {
          void form.validateFields().then(async (res) => {
            const {
              afterSaleReceiptAutoUploadRemarkFlag,
              afterSaleReceiptFlag,
              afterSaleReceiptRemarkTemplate,
              afterSaleGenSaleAutoUploadRemarkFlag,
              afterSaleGenSaleFlag,
              afterSaleGenSaleNode,
              afterSaleGenSaleRemarkTemplate,
            } = res;
            const response = await setSysConfig({
              afterSaleReceiptAutoUploadRemarkFlag:
                Number(afterSaleReceiptAutoUploadRemarkFlag) || 0,
              afterSaleReceiptFlag,
              afterSaleReceiptRemarkTemplate,
              afterSaleGenSaleAutoUploadRemarkFlag:
                Number(afterSaleGenSaleAutoUploadRemarkFlag) || 0,
              afterSaleGenSaleFlag,
              afterSaleGenSaleNode,
              afterSaleGenSaleRemarkTemplate,
              group: QueryAfterSaleBillSetting.售后订单备注旗帜,
            });
            if (response.success) {
              msgSuccess('自动上传备注配置成功');
              cb?.();
            }
          });
        }}
        form={form}
        enableUnsavedWarning={false}
        labelAlign="left"
      >
        <Form.Item
          label="【退货退款】【拒收退货】【换货】售后单确认收货后，自动上传备注&更新旗帜"
          name="afterSaleReceiptAutoUploadRemarkFlag"
          className="mb-[8px]"
          valuePropName="checked"
        >
          <Switch defaultChecked />
        </Form.Item>
        <Form.Item
          label="更新旗帜"
          name="afterSaleReceiptFlag"
          className="mb-[8px]"
          initialValue="0"
        >
          <FlagRadioGroup
            options={[
              { key: 0, value: 'gray' },
              { key: 1, value: 'red' },
              { key: 2, value: 'orange' },
              { key: 3, value: 'green' },
              { key: 4, value: 'blue' },
              { key: 5, value: 'purple' },
            ]}
          />
        </Form.Item>
        <Form.Item
          label="模板变量"
          name="receiveTempVar"
          className="mb-[8px]"
          initialValue={false}
        >
          {templateVar.map((el) => {
            return (
              <Tag
                className="cursor-pointer"
                onClick={() => {
                  const currentTemp = form.getFieldValue(
                    'afterSaleReceiptRemarkTemplate',
                  ) as string;
                  form.setFieldsValue({
                    afterSaleReceiptRemarkTemplate: `${currentTemp}[${el}]`,
                  });
                }}
                key={el}
              >
                {el}
              </Tag>
            );
          })}
        </Form.Item>
        <Form.Item
          label="备注内容"
          name="afterSaleReceiptRemarkTemplate"
          className="mb-[8px]"
          initialValue="收）[规格编码]*[实收数量]"
        >
          <Input />
        </Form.Item>
        <Form.Item
          htmlFor={undefined}
          label={
            <div
              className="flex items-center"
              onClick={(e) => e.stopPropagation()}
            >
              【换货】【补发】生成的新订单
              <Form.Item
                label="备注内容"
                name="afterSaleGenSaleNode"
                className="mb-[0px] min-w-[130px]"
                initialValue={1}
              >
                <Select onClick={(e) => e.stopPropagation()}>
                  <Select.Option value={3}>取号后</Select.Option>
                  <Select.Option value={2}>发货后</Select.Option>
                  <Select.Option value={1}>打单后</Select.Option>
                </Select>
              </Form.Item>
              ，自动上传备注&更新旗帜
            </div>
          }
          name="afterSaleGenSaleAutoUploadRemarkFlag"
          className="mb-[8px]"
          initialValue={false}
        >
          <Switch />
        </Form.Item>
        <Form.Item
          label="更新旗帜"
          name="afterSaleGenSaleFlag"
          className="mb-[8px]"
          initialValue="0"
        >
          <FlagRadioGroup
            options={[
              { key: 0, value: 'gray' },
              { key: 1, value: 'red' },
              { key: 2, value: 'orange' },
              { key: 3, value: 'green' },
              { key: 4, value: 'blue' },
              { key: 5, value: 'purple' },
            ]}
          />
        </Form.Item>
        <Form.Item
          label="模板变量"
          name="postTempVar"
          className="mb-[8px]"
          initialValue={false}
        >
          {postTemplateVar.map((el) => {
            return (
              <Tag
                className="cursor-pointer"
                onClick={() => {
                  const currentTemp = form.getFieldValue(
                    'afterSaleGenSaleRemarkTemplate',
                  ) as string;
                  form.setFieldsValue({
                    afterSaleGenSaleRemarkTemplate: `${currentTemp}[${el}]`,
                  });
                }}
                key={el}
              >
                {el}
              </Tag>
            );
          })}
        </Form.Item>
        <Form.Item
          label="备注内容"
          name="afterSaleGenSaleRemarkTemplate"
          className="mb-[8px]"
          initialValue=""
        >
          <Input />
        </Form.Item>
      </Form>
    </Flex>
  );
};

export default AutoUploadRemark;
