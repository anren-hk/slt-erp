import {
  defaultMinAmount,
  type LoanPopUpModalProps,
  type LoanPopUpModalRef,
} from './LoanPopUpModal.types';
import {
  Button,
  Checkbox,
  Condition,
  Flex,
  Form,
  InputNumber,
  Modal,
  Typography,
} from '@slt/base-ui';
import { symbols } from '@slt/base-utils';
import { PLACEHOLDER } from '@slt/utils';
import { settlementProtocolLink } from '../../data';
import { forwardRef, useImperativeHandle } from 'react';
import { ValidatePasswordModal } from '@/pages/accountCenter/components/validatePasswordModal/ValidatePasswordModal';
import { FinanceOperateResultModal } from '@/components/biz';
import { useLoanPopUpModal } from './useLoanPopUpModal';

/** 易投流-借钱弹窗 */
export const LoanPopUpModal = forwardRef<
  LoanPopUpModalRef,
  LoanPopUpModalProps
>((props, ref) => {
  const {
    financeRateInfo,
    form,
    interest,
    maxAmountValue,
    maxAmount,
    resultModalRef,
    loanPopUpModalRef,
    validatePasswordModalRef,
    confirmLoading,
    checked,
    setChecked,
    handleShowLoanPopUpModal,
    handleCancelLoanPopUpModal,
    onValidatePasswordSuccess,
    onSubmit,
    onSuccessModalOk,
    handleAmountChange,
    handleForgetPassword,
  } = useLoanPopUpModal(props);

  useImperativeHandle(ref, () => ({
    showModal: handleShowLoanPopUpModal,
    onCancel: handleCancelLoanPopUpModal,
  }));

  return (
    <>
      <Modal
        title="借钱"
        type="edit"
        ref={loanPopUpModalRef}
        size="m"
        confirmLoading={confirmLoading}
        onCancel={handleCancelLoanPopUpModal}
        footer={() => {
          return (
            <Flex align="center" justify="space-between" className="w-full">
              <Flex align="center">
                <Checkbox
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                >
                  勾选已同意代表同意
                </Checkbox>
                <Typography.Link
                  target="_blank"
                  href={settlementProtocolLink.易投流借款协议}
                >
                  《借款协议》
                </Typography.Link>
              </Flex>

              <Flex gap={8}>
                <Button onClick={handleCancelLoanPopUpModal}>取消</Button>
                <Button type="primary" disabled={!checked} onClick={onSubmit}>
                  确定
                </Button>
              </Flex>
            </Flex>
          );
        }}
      >
        <Form
          enableUnsavedWarning={false}
          form={form}
          className="w-full overflow-hidden"
        >
          <Form.Item
            name="amount"
            style={{ marginBottom: 8 }}
            rules={[
              {
                validator: (_, value) => {
                  if (!value || value < defaultMinAmount) {
                    return Promise.reject(
                      new Error(`借款金额不能小于${defaultMinAmount}`),
                    );
                  } else if (value && value > maxAmountValue) {
                    return Promise.reject(
                      new Error(`借款金额不能大于${maxAmount}`),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
            extra={
              <Typography.Text type="secondary">
                年化利率 {financeRateInfo?.interestRateValue ?? 0}%
                {interest?.daily ? `（一天${interest?.daily}元）` : ''}
                ，按天算利息，随时可还
              </Typography.Text>
            }
          >
            <InputNumber
              addonAfter="元"
              size="large"
              placeholder="请输入"
              max={maxAmountValue}
              precision={2}
              onBlur={handleAmountChange}
            />
          </Form.Item>

          <Flex
            vertical
            gap={4}
            className="mb-xs rounded-sm bg-fill-tertiary p-xs"
          >
            <Flex align="center">
              <Typography.Text className="w-[70px] text-text-secondary">
                借款多久：
              </Typography.Text>
              <Typography.Text>一个月</Typography.Text>
            </Flex>
            <Flex align="center">
              <Typography.Text className="w-[70px] text-text-secondary">
                怎么还：
              </Typography.Text>
              <Typography.Text>随借随还，一次性全额还</Typography.Text>
            </Flex>
            <Flex align="center">
              <Typography.Text className="w-[70px] text-text-secondary">
                收款账户：
              </Typography.Text>
              <Typography.Text>书链通账户余额</Typography.Text>
            </Flex>
            <Flex align="center">
              <Typography.Text className="w-[70px] text-text-secondary">
                总利息：
              </Typography.Text>
              <Condition visible={Boolean(interest?.total && interest?.daily)}>
                <Flex align="center">
                  <Typography.Text className="mr-[10px] font-[500] text-red">
                    {symbols.yuan}
                    {interest?.total}
                  </Typography.Text>
                  <Typography.Text className="text-text-secondary">
                    一天只需{interest?.daily}元
                  </Typography.Text>
                </Flex>
              </Condition>
              <Condition visible={!(interest?.total && interest?.daily)}>
                {PLACEHOLDER}
              </Condition>
            </Flex>
          </Flex>
        </Form>
      </Modal>

      <FinanceOperateResultModal
        ref={resultModalRef}
        title="提交结果"
        firstTips={{ success: '借款提交成功' }}
        subTips={{ success: '预计30分钟内到账' }}
        onClose={onSuccessModalOk}
      />

      <ValidatePasswordModal
        ref={validatePasswordModalRef}
        onValidateSuccess={onValidatePasswordSuccess}
        onForgetPassword={handleForgetPassword}
      />
    </>
  );
});
