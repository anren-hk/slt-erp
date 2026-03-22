import type { LoanDetailModalProps } from './LoanDetailModal.types';
import { symbols } from '@slt/base-utils';
import { Button, Flex, Image, Modal, Tag, Typography } from '@slt/base-ui';
import { useMemo } from 'react';
import dayjs from 'dayjs';
import { loanIcon, LoanStatusType } from '@/pages/easyCasting/data';
import { PaymentConfirmTipsModal } from '../paymentConfirmTipsModal/PaymentConfirmTipsModal';
import { useLoanDetailModal } from './useLoanDetailModal';

export const LoanDetailModal = (props: LoanDetailModalProps) => {
  const {
    modalRef,
    detailInfo,
    tipsModalRef,
    handleImmediatelyRepayment,
    handleShowModal,
    handleCancel,
    handleDownloadContract,
    onReload,
  } = useLoanDetailModal(props);

  const {
    applyCode = '',
    applyTime = '',
    interestDailyRate = '',
    loanType = '',
    dailyRepayAmount = '',
    dailyRepayInterest = '',
    totalPrincipal = '',
    billingDate,
    loanStatus,
    loanTime = '',
  } = detailInfo || {};

  /** 获取最后还款日的月-日 */
  const [month, day] = useMemo(
    () =>
      billingDate ? dayjs(billingDate).format('MM-DD').split('-') : ['', ''],
    [billingDate],
  );
  /** 借款已结清 */
  const isPayOff = useMemo(
    () =>
      loanStatus &&
      [LoanStatusType['已结清'], LoanStatusType['未生效']].includes(loanStatus),
    [loanStatus],
  );
  /** 借款已逾期 */
  const isLoanOverdue = useMemo(
    () => loanStatus === LoanStatusType['逾期'],
    [loanStatus],
  );

  const cardStyle = useMemo(() => {
    return isLoanOverdue
      ? {
          borderColor: 'transparent',
          backgroundClip: 'padding-box, border-box',
          backgroundOrigin: 'padding-box, border-box',
          backgroundImage:
            'linear-gradient(0deg, #FFFFFF 70%, #FFF1F0 96%), linear-gradient(0deg, #F7F7F7 70%, #FFC0C0 96%)',
          boxShadow: '0px 4px 16px 0px #F7F7F7',
        }
      : {
          borderColor: '#F0F0F0',
          background: '#FAFAFA',
          boxShadow: '0px 4px 16px 0px #F7F7F7',
        };
  }, [isLoanOverdue]);

  return (
    <>
      <Modal
        type="edit"
        title="借款详情"
        size="xl"
        ref={modalRef}
        footer={false}
        onCancel={handleCancel}
        trigger={
          <Typography.Link onClick={handleShowModal}>查看详情</Typography.Link>
        }
      >
        <Flex
          align="center"
          justify="space-between"
          className="rounded-lg border border-solid px-lg py-base"
          style={cardStyle}
        >
          <Flex vertical align="flex-start">
            <Flex align="center">
              <Typography.Text className="text-base">
                剩余待还（元）
              </Typography.Text>
              {isLoanOverdue ? <Tag color="error">有逾期</Tag> : null}
            </Flex>
            {isPayOff ? (
              <Typography.Text className="text-[32px] font-[700] leading-[48px] text-cyan-6">
                无需还款
              </Typography.Text>
            ) : (
              <Typography.Text className="text-[32px] font-[700] leading-[48px] text-blue-6">
                {symbols.yuan}
                {dailyRepayAmount}
              </Typography.Text>
            )}
            <Typography.Text>
              最后还款日{billingDate ? `${month}月${day}日` : ''}
            </Typography.Text>
            <Flex className="mt-xs text-text-secondary">
              <div className="pr-base">
                <div>订单类型：{loanType}</div>
                <div>申请时间：{applyTime}</div>
                <div>
                  协议：
                  <span
                    className="cursor-pointer text-blue"
                    onClick={handleDownloadContract}
                  >
                    《借款协议》
                  </span>
                </div>
              </div>
              <div className="pr-base">
                <div>
                  <span className="mr-base">|</span>借款订单号：{applyCode}
                </div>
                <div>
                  <span className="mr-base">|</span>
                  放款时间：{loanTime}
                </div>
              </div>
            </Flex>
            {isPayOff ? null : (
              <Button
                type="primary"
                className="mt-xs w-[88px]"
                onClick={handleImmediatelyRepayment}
              >
                立即还款
              </Button>
            )}
          </Flex>
          <Image
            preview={false}
            width={148}
            height={148}
            src={isLoanOverdue ? loanIcon.overdue : loanIcon.common}
          />
        </Flex>
        <Flex wrap="nowrap" className="my-sm h-[80px]">
          <Flex vertical flex={1} align="center" className="py-xs">
            <Typography.Text className="text-lg font-strong">
              {symbols.yuan}
              {totalPrincipal}
            </Typography.Text>
            <Typography.Text className="text-base text-text-secondary">
              本金
            </Typography.Text>
          </Flex>
          <Flex
            vertical
            flex={1}
            align="center"
            className="py-xs text-text-secondary"
          >
            <Typography.Text className="text-lg font-strong">
              {symbols.yuan}
              {dailyRepayInterest}
              （日利率{interestDailyRate}‰）
            </Typography.Text>
            <Typography.Text className="text-base text-text-secondary">
              服务费
            </Typography.Text>
          </Flex>
          <Flex
            vertical
            flex={1}
            align="center"
            className="py-xs text-text-secondary"
          >
            <Typography.Text className="text-lg font-strong">
              {symbols.yuan}
              {dailyRepayAmount}
            </Typography.Text>
            <Typography.Text className="text-base text-text-secondary">
              合计应还
            </Typography.Text>
          </Flex>
        </Flex>
      </Modal>
      <PaymentConfirmTipsModal ref={tipsModalRef} onReload={onReload} />
    </>
  );
};
