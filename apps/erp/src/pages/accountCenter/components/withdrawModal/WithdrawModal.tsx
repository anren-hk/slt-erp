import type { WithdrawModalProps } from './WithdrawModal.types';
import {
  BankIcon,
  Button,
  Flex,
  Form,
  InputNumber,
  Modal,
  Popover,
  QuestionCircleOutlined,
  Select,
  Spin,
  Typography,
} from '@slt/base-ui';
import { symbols } from '@slt/base-utils';
import { cloneElement, useMemo } from 'react';
import { ArrivalTimeRadio } from './arrivalTimeRadio/ArrivalTimeRadio';
import { ChargingStandardPopoverContent } from './chargingStandardPopoverContent/ChargingStandardPopoverContent';
import { ValidatePasswordModal } from '../validatePasswordModal/ValidatePasswordModal';
import { FinanceOperateResultModal } from '@/components/biz';
import { useWithdrawModal } from './useWithdrawModal';
import { isNil } from 'lodash-es';

/** 账户中心-提现弹窗 */
export const WithdrawModal = (props: WithdrawModalProps) => {
  const {
    children,
    queryWithdrawInfoLoading,
    form,
    needWithdrawCharge,
    applyWithdrawLoading,
    withdrawSuccessData,
    totalAmount,
    withdrawRuleInfo,
    withdrawChargeData,
    withdrawInfo,
    withdrawModalRef,
    resultModalRef,
    validatePasswordModalRef,
    handleShowWithdrawModal,
    onClickWithdrawAll,
    handleWithdrawFormFinish,
    onPasswordValidateSuccess,
    handleAddBankAccount,
    handleValuesChange,
    onValidateForgetPassword,
  } = useWithdrawModal(props);

  const {
    memberBankCardList = [],
    realName,
    mobile,
    availableBalance = '0.00',
  } = withdrawInfo || {};
  const {
    charge: serviceCharge = '0.00',
    overLimit,
    maxAmount: maxWithdrawAmount,
    maxCharge: maxWithdrawCharge,
  } = withdrawChargeData || {};

  /** 能提现的最大金额，取[账户可用余额]和[最多可提现金额]中的最小值 */
  const realMaxValue = useMemo(() => {
    const newAvailableBalance =
      Number(availableBalance?.toString()?.replaceAll(',', '')) || 0;
    const newMaxWithdrawAmount =
      Number(maxWithdrawAmount?.toString()?.replaceAll(',', '')) || 0;

    if (newAvailableBalance && newMaxWithdrawAmount) {
      return Math.min(newAvailableBalance, newMaxWithdrawAmount);
    } else if (newMaxWithdrawAmount > 0) {
      return newMaxWithdrawAmount;
    } else if (newAvailableBalance > 0) {
      return newAvailableBalance;
    }
  }, [maxWithdrawAmount, availableBalance]);

  const memberBankOptions = useMemo(() => {
    return memberBankCardList.map((item) => {
      return {
        label: (
          <Flex align="center">
            <BankIcon type={item.icon} className="mr-xxs" />
            <Typography.Text className="overflow-hidden text-ellipsis whitespace-nowrap">
              {item.bankName} 尾号{item.bankAccountNo?.slice(-4)}
            </Typography.Text>
          </Flex>
        ),
        value: item.id,
        searchValue: `${item.bankName}` + `${item.bankAccountNo}`,
      };
    });
  }, [memberBankCardList]);

  return (
    <>
      {cloneElement(children, { onClick: handleShowWithdrawModal })}
      <Modal
        title="提现"
        type="edit"
        size="m"
        ref={withdrawModalRef}
        okText="确认提现"
        confirmLoading={applyWithdrawLoading}
        onOk={() => form.submit()}
      >
        <Spin spinning={queryWithdrawInfoLoading || applyWithdrawLoading}>
          <Flex
            align="center"
            className="mb-lg w-full rounded-lg bg-layout px-xl py-sm"
          >
            <Flex vertical className="w-[49%] pr-base">
              <Typography.Text className="mb-xs text-base">
                提现账户
              </Typography.Text>
              <Flex align="center" gap={8}>
                <Typography.Text
                  className="break-keep font-[500] leading-[40px]"
                  ellipsis={{ tooltip: realName }}
                >
                  {realName}
                </Typography.Text>
                <Typography.Text className="break-keep font-[400] leading-[40px]">
                  {mobile}
                </Typography.Text>
              </Flex>
            </Flex>
            <div className="h-lg w-[1px] bg-fill" />
            <Flex vertical flex={1} className="pl-xl">
              <Typography.Text className="mb-xs text-base">
                账户余额（元）
              </Typography.Text>
              <Typography.Text className="text-[20px] font-[500] leading-[40px] text-volcano">
                {symbols.yuan}
                {availableBalance}
              </Typography.Text>
            </Flex>
          </Flex>
          <Form
            enableUnsavedWarning={false}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
            form={form}
            onValuesChange={(changed) => {
              if (!('amount' in changed)) {
                // 提现金额改变在inputNumber的onBlur里触发
                handleValuesChange(changed);
              }
            }}
            onFinish={handleWithdrawFormFinish}
          >
            <Form.Item
              className="!mb-base"
              label={
                <Typography.Text>
                  <Typography.Text type="danger" className="text-[14px]">
                    *&nbsp;
                  </Typography.Text>
                  提现银行帐户
                </Typography.Text>
              }
            >
              <Flex align="center">
                <Form.Item
                  noStyle
                  name="memberBankCardId"
                  rules={[{ required: true, message: '请选择提现银行帐户' }]}
                >
                  <Select
                    placeholder="请选择"
                    options={memberBankOptions}
                    filterOption={(inputValue, option) => {
                      const { searchValue } = (option || {}) as {
                        searchValue?: string;
                      };
                      return !!searchValue?.includes(inputValue);
                    }}
                  />
                </Form.Item>
                <Button type="link" onClick={handleAddBankAccount}>
                  添加银行账户
                </Button>
              </Flex>
            </Form.Item>

            <Form.Item
              className="!mb-base"
              label={
                <Typography.Text>
                  <Typography.Text type="danger" className="text-[14px]">
                    *&nbsp;
                  </Typography.Text>
                  提现金额
                </Typography.Text>
              }
              extra={
                <Typography.Text type="secondary">
                  可提现金额：{availableBalance}元
                </Typography.Text>
              }
              help={
                overLimit ? (
                  <Typography.Text type="danger">
                    本账户最多可提现{maxWithdrawAmount}元，剩余
                    {maxWithdrawCharge}元作为手续费
                  </Typography.Text>
                ) : undefined
              }
            >
              <Flex>
                <Form.Item
                  noStyle
                  name="amount"
                  validateStatus={overLimit ? 'error' : undefined}
                  rules={[
                    { required: true, message: '请输入提现金额' },
                    {
                      validator: (_, value?: number) => {
                        if (!realMaxValue) {
                          return Promise.reject(
                            new Error(`提现金额不能大于0.00元，请重新输入`),
                          );
                        } else if (!value || Number(value) <= 0) {
                          return Promise.reject(
                            new Error(`提现金额不能为0.00元，请重新输入`),
                          );
                        } else if (realMaxValue && value > realMaxValue) {
                          return Promise.reject(
                            new Error(
                              `提现金额不能大于${Number(realMaxValue)
                                .toFixed(2)
                                .replace(
                                  /\d(?=(\d{3})+\.)/g,
                                  '$&,',
                                )}元，请重新输入`,
                            ),
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber
                    addonAfter="元"
                    placeholder="请输入"
                    min={0}
                    precision={2}
                    stringMode
                    onBlur={(e) =>
                      handleValuesChange({ amount: e.target.value })
                    }
                  />
                </Form.Item>
                <Button
                  type="link"
                  className="flex-shrink-0 leading-[32px]"
                  onClick={onClickWithdrawAll}
                >
                  全部提现
                </Button>
              </Flex>
            </Form.Item>

            <Form.Item label="到账时间" name="arrivalTime" className="!mb-xs">
              <ArrivalTimeRadio withdrawRuleInfo={withdrawRuleInfo} />
            </Form.Item>
            <Form.Item label="服务费" className="!mb-0">
              <Flex align="center">
                <Typography.Text className="font-[500] text-volcano">
                  {symbols.yuan}&nbsp;
                  {serviceCharge}
                </Typography.Text>
                <Typography.Text className="ml-xs text-text-secondary">
                  付款总额：{symbols.yuan} {totalAmount ?? '0.00'}
                </Typography.Text>
                <Popover
                  content={
                    <ChargingStandardPopoverContent
                      withdrawRule={withdrawRuleInfo ? [withdrawRuleInfo] : []}
                    />
                  }
                >
                  <Typography.Link className="ml-xs flex items-center">
                    收费标准
                    <QuestionCircleOutlined className="ml-xxs" />
                  </Typography.Link>
                </Popover>
              </Flex>
            </Form.Item>
          </Form>
        </Spin>
      </Modal>

      <ValidatePasswordModal
        ref={validatePasswordModalRef}
        onValidateSuccess={onPasswordValidateSuccess}
        onForgetPassword={() => onValidateForgetPassword?.()}
      />

      <FinanceOperateResultModal
        ref={resultModalRef}
        title="提现"
        size="s"
        firstTips={{
          success: `提现申请成功，${needWithdrawCharge ? '预计当日24点前到账' : '预计下一个工作日内到账'}`,
        }}
        extraNode={
          <Flex
            align="center"
            className="mt-base w-full rounded-lg bg-layout px-lg py-sm"
          >
            <Flex flex={1} vertical>
              <Typography.Text className="mb-xs">收款账户</Typography.Text>
              <Flex align="flex-start" className="leading-[24px]">
                <BankIcon type={withdrawSuccessData?.bankIcon} />
                <Typography.Text>
                  {withdrawSuccessData?.bankAccount}
                </Typography.Text>
              </Flex>
            </Flex>
            <div className="h-lg w-[1px] bg-fill" />
            <Flex flex={1} vertical className="pl-lg">
              <Typography.Text className="mb-xs">
                提现金额（元）
              </Typography.Text>
              <Typography.Text className="text-lg font-[500] text-volcano">
                {symbols.yuan}
                {withdrawSuccessData?.amount}
              </Typography.Text>
            </Flex>
          </Flex>
        }
      />
    </>
  );
};
