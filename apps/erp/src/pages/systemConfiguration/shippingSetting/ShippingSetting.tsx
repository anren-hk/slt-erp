import {
  Button,
  Condition,
  Flex,
  Form,
  FullSpin,
  InputNumber,
  msgInfo,
  msgSuccess,
  Partition,
  Radio,
  Switch,
  Typography,
  useDesignToken,
  type FormProps,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  deliverConfigSelectService,
  deliverConfigUpdateService,
  type DeliverConfigSelectResponse,
  type DeliverConfigUpdateParams,
} from '@slt/services';
import { SHIPPING_SETTING_TITLE } from '../constants';
import { isSubset, maxInputInt, removeUndefinedProperties } from '@slt/utils';
import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { createStyles } from 'antd-style';
import { useSystemConfigurationContext } from '../PageContext';

const byPercentageStep = '0.0001';
const byWeightStep = '0.01';

const minByWeightValue = 0.01;
const minByPercentageValue = 0.0001;

function ShippingSetting() {
  const token = useDesignToken();
  const { showSaveBtn } = useSystemConfigurationContext();
  const { styles, cx } = useStyles();
  const {
    data: shippingData,
    isLoading,
    reload: shippingDataReload,
  } = useQuery(deliverConfigSelectService());
  const { mutate: mutateDeliverConfigUpdate } = useMutation(
    deliverConfigUpdateService,
  );

  const [form] = Form.useForm<DeliverConfigSelectResponse>();
  const checkType = Form.useWatch('checkType', form);
  const weightCheck = Form.useWatch('weightCheck', form);
  const [hasEdit, setHasEdit] = useState(false);

  const byPercentageRef = useRef<HTMLInputElement>(null);
  const byWeightRef = useRef<HTMLInputElement>(null);

  const onFinish: FormProps<DeliverConfigUpdateParams>['onFinish'] = (
    values,
  ) => {
    if (!shippingData) {
      return;
    }

    const isSame = isSubset(shippingData, removeUndefinedProperties(values));

    if (isSame) {
      msgInfo('请勿重复保存');
      return;
    }

    const params: DeliverConfigUpdateParams = {
      ...values,
    };
    if (shippingData.id) {
      params.id = shippingData.id;
    }

    mutateDeliverConfigUpdate(params).then((res) => {
      if (res.code === 200) {
        msgSuccess('保存成功');
        shippingDataReload();
      } else {
        form.resetFields();
      }

      setHasEdit(false);
    });
  };

  const handleOnWeightVerify = (checked: boolean) => {
    if (!checked) {
      const formValues = form.getFieldsValue();
      form.setFieldsValue({
        ...formValues,
        checkType: undefined,
        byWeight: undefined,
        byPercentage: undefined,
      });
    }
  };

  const initialValues = useMemo(() => {
    if (!shippingData) {
      return shippingData;
    }

    const newValues = {
      ...shippingData,
      autoShipAfterInspect: shippingData.autoShipAfterInspect ?? true,
    };
    if (
      shippingData.checkType === 1 &&
      shippingData.byPercentage !== undefined
    ) {
      newValues.byPercentage = undefined;
    }
    if (shippingData.checkType === 2 && shippingData.byWeight !== undefined) {
      newValues.byWeight = undefined;
    }
    return newValues;
  }, [shippingData]);

  useEffect(() => {
    if (!hasEdit) {
      return;
    }

    // TODO：切换时需要触发验证规则，让错误信息重置
    switch (checkType) {
      case 1:
        byWeightRef.current?.focus();
        form.setFieldValue('byPercentage', undefined);
        form.validateFields(['byPercentage']);
        break;
      case 2:
        byPercentageRef.current?.focus();
        form.setFieldValue('byWeight', undefined);
        form.validateFields(['byWeight']);
        break;
    }
  }, [checkType, form, byWeightRef, byPercentageRef, hasEdit]);

  useEffect(() => {
    if (!hasEdit) {
      return;
    }

    if (weightCheck && checkType === undefined) {
      form.setFieldValue('checkType', 1);
    }
    // TODO：关闭时需要触发验证规则，让错误信息重置
    if (weightCheck === false) {
      form.validateFields(['byWeight', 'byPercentage']);
    }
  }, [weightCheck, form, hasEdit, checkType]);

  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {initialValues && !isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={initialValues}
          onValuesChange={() => setHasEdit(true)}
        >
          <Partition title={SHIPPING_SETTING_TITLE}>
            <Flex vertical>
              <Typography.Text className="mb-base px-xs py-xxs text-base text-text-secondary">
                发货流程管控
              </Typography.Text>
              <Flex>
                <Form.Item name="mustInspectBeforeShip" valuePropName="checked">
                  <Switch />
                </Form.Item>
                <Flex className="ml-xs pt-xxs">
                  <Typography.Text>发货前必须验货</Typography.Text>
                  <Typography.Text
                    className="ml-xs"
                    style={{ color: token.colorTextDescription }}
                  >
                    开启后，【打单发货】页面【批量发货】【手工发货】功能会校验订单验货状态，订单必须验货后才能执行发货。
                  </Typography.Text>
                </Flex>
              </Flex>
              <Flex>
                <Form.Item name="autoShipAfterInspect" valuePropName="checked">
                  <Switch defaultChecked />
                </Form.Item>
                <Flex className="ml-xs pt-xxs">
                  <Typography.Text>验货后自动发货</Typography.Text>
                  <Typography.Text
                    className="ml-xs"
                    style={{ color: token.colorTextDescription }}
                  >
                    开启后，订单验货通过后自动执行发货。
                  </Typography.Text>
                </Flex>
              </Flex>
            </Flex>
            <Flex vertical>
              <Typography.Text className="mb-base px-xs py-xxs text-base text-text-secondary">
                称重校验设置
              </Typography.Text>
              <Flex className="flex-1">
                <Form.Item name="weightCheck">
                  <Switch onClick={handleOnWeightVerify} />
                </Form.Item>
                <Flex className="ml-xs flex-1 pt-xxs" vertical>
                  <Typography.Text>开启重量校验</Typography.Text>
                  <Flex
                    vertical
                    className="-ml-xxl mb-base mt-sm w-2/3 bg-fill-quaternary p-base pb-0"
                  >
                    <Form.Item name="checkType" className="mb-0">
                      <Radio.Group
                        className="flex flex-col justify-center"
                        disabled={!weightCheck}
                      >
                        <Flex
                          align="center"
                          justify="space-between"
                          className="mb-lg"
                        >
                          <Radio value={1}>按重量误差校验</Radio>
                          <Flex
                            align="center"
                            justify="center"
                            className="mr-[120px]"
                          >
                            <Typography.Text
                              className={clsx({
                                'cursor-not-allowed text-disabled': !(
                                  checkType === 1 && weightCheck
                                ),
                              })}
                            >
                              称重重量和预估重量误差在
                            </Typography.Text>
                            <Form.Item
                              name="byWeight"
                              className={cx('mx-xs mb-0', styles.weightInput)}
                              rules={[
                                {
                                  required: false,
                                },
                                ({ getFieldValue }) => ({
                                  validator(_, value) {
                                    if (
                                      getFieldValue('checkType') === 1 &&
                                      !value
                                    ) {
                                      return Promise.reject(
                                        new Error('请输入数值'),
                                      );
                                    }
                                    return Promise.resolve();
                                  },
                                }),
                              ]}
                            >
                              <InputNumber
                                ref={byPercentageRef}
                                min={minByPercentageValue}
                                max={maxInputInt}
                                precision={4}
                                step={byPercentageStep}
                                placeholder="请输入"
                                disabled={!(checkType === 1 && weightCheck)}
                              />
                            </Form.Item>
                            <Typography.Text
                              className={clsx({
                                'cursor-not-allowed text-disabled': !(
                                  checkType === 1 && weightCheck
                                ),
                              })}
                            >
                              kg以内
                            </Typography.Text>
                          </Flex>
                        </Flex>
                        <Flex
                          align="center"
                          justify="space-between"
                          className="mb-lg"
                        >
                          <Radio value={2}>按重量误差百分比校验</Radio>
                          <Flex
                            align="center"
                            justify="center"
                            className="mr-[120px]"
                          >
                            <Typography.Text
                              className={clsx({
                                'cursor-not-allowed text-disabled': !(
                                  checkType === 2 && weightCheck
                                ),
                              })}
                            >
                              称重重量和预估重量误差百分比在
                            </Typography.Text>
                            <Form.Item
                              name="byPercentage"
                              className={cx('mx-xs mb-0', styles.weightInput)}
                              rules={[
                                {
                                  required: false,
                                },
                                ({ getFieldValue }) => ({
                                  validator(_, value) {
                                    if (
                                      getFieldValue('checkType') === 2 &&
                                      !value
                                    ) {
                                      return Promise.reject(
                                        new Error('请输入数值'),
                                      );
                                    }
                                    return Promise.resolve();
                                  },
                                }),
                              ]}
                            >
                              <InputNumber
                                ref={byWeightRef}
                                min={minByWeightValue}
                                max={maxInputInt}
                                precision={2}
                                step={byWeightStep}
                                placeholder="请输入"
                                disabled={!(checkType === 2 && weightCheck)}
                              />
                            </Form.Item>
                            <Typography.Text
                              className={clsx({
                                'cursor-not-allowed text-disabled': !(
                                  checkType === 2 && weightCheck
                                ),
                              })}
                            >
                              % 以内
                            </Typography.Text>
                          </Flex>
                        </Flex>
                      </Radio.Group>
                    </Form.Item>
                  </Flex>
                </Flex>
              </Flex>
            </Flex>
          </Partition>
          <Condition visible={showSaveBtn}>
            <Form.Item>
              <Button className="ml-sm" type="primary" htmlType="submit">
                保存
              </Button>
            </Form.Item>
          </Condition>
        </Form>
      ) : null}
      <FullSpin spinning={Boolean(!shippingData || isLoading)} />
    </Flex>
  );
}

export default ShippingSetting;

const useStyles = createStyles(({ token, css }) => ({
  weightInput: css`
    .ant-row {
      .ant-col {
        .ant-form-item-additional {
          position: absolute;
        }
      }
    }
  `,
}));
