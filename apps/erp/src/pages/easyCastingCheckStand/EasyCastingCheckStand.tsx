import {
  Button,
  Condition,
  Flex,
  IconFont,
  Radio,
  RedoOutlined,
  Typography,
} from '@slt/base-ui';
import { symbols } from '@slt/base-utils';
import { useEasyCastingCheckStand } from './useEasyCastingCheckStand';
import { useMemo } from 'react';
import { isNaN } from 'lodash-es';
import { cx } from 'antd-style';
import { ValidatePasswordModal } from '../accountCenter/components/validatePasswordModal/ValidatePasswordModal';
import { EasyCastingBackground } from '../easyCasting/components/easyCastingBackground/EasyCastingBackground';
import { FinanceOperateResultModal } from '@/components/biz';

/** 易投流-收银台 */
const EasyCastingCheckStand = () => {
  const {
    tradeInfo,
    selectedPayWay,
    validatePasswordModalRef,
    resultModalRef,
    handleGetTradeInfo,
    setSelectedPayWay,
    handleClose,
    handleClickPay,
    handleForgetPassword,
    handleCheckStandPayment,
  } = useEasyCastingCheckStand();
  const {
    goodsName = '',
    totalAmount = '0.00',
    payWayList = [],
  } = tradeInfo || {};

  /** 总待还金额(分) */
  const totalAmountNum = useMemo(
    () => Number(totalAmount.replace(/,/g, '')),
    [totalAmount],
  );

  return (
    <EasyCastingBackground>
      <Flex
        vertical
        gap={24}
        className="min-h-[320px] rounded-lg bg-white p-lg"
        style={{ boxShadow: '0px 4px 16px 0px rgba(0, 0, 0, 0.05)' }}
      >
        <Flex
          align="center"
          className="rounded-outer bg-fill-tertiary px-lg py-base"
        >
          <Flex flex={1} className="overflow-hidden">
            <Typography.Text className="text-lg text-text-secondary">
              商品名称：
            </Typography.Text>
            <Typography.Paragraph
              className="!mb-0 flex-1 text-lg"
              ellipsis={{ rows: 2, tooltip: tradeInfo?.goodsName }}
            >
              {goodsName}
            </Typography.Paragraph>
          </Flex>
          <Typography.Text className="text-[36px] font-[500] leading-[44px] text-volcano-6">
            {symbols.yuan}
            {totalAmount}
          </Typography.Text>
        </Flex>

        <Flex vertical gap={8} className="w-full">
          <Flex justify="space-between">
            <Typography.Text className="text-lg">支付选择</Typography.Text>
            <Typography.Link onClick={handleGetTradeInfo}>
              <RedoOutlined className="mr-xxs" />
              刷新可用余额
            </Typography.Link>
          </Flex>
          <Flex vertical>
            {payWayList.map((item) => {
              const {
                id,
                name,
                code = '',
                availableBalance: balance = '',
                available,
                reason = '',
              } = item;
              const iconType = available
                ? 'icon-guozai-orange'
                : 'icon-guozai-grey';
              const balanceNum = Number(balance.replace(/,/g, '')); // 可用余额(分)
              const isPayAble = !!(available && balanceNum >= totalAmountNum);
              const isSelected = code === selectedPayWay;

              return (
                <Flex
                  key={id}
                  justify="space-between"
                  align="center"
                  className={cx(
                    'cursor-pointer rounded-lg p-base hover:bg-fill-quaternary',
                  )}
                  onClick={() => {
                    if (isPayAble) {
                      setSelectedPayWay(code);
                    }
                  }}
                >
                  <Flex gap={8} align="center">
                    <Radio
                      key={id}
                      value={code}
                      disabled={!isPayAble}
                      checked={isSelected}
                      className="m-0"
                    />
                    <IconFont className="text-[32px]" type={iconType} />
                    <Typography.Text>
                      {name}
                      <Condition visible={!isNaN(balanceNum)}>
                        <Typography.Text>
                          （可用余额
                          <Typography.Text type="danger">
                            {symbols.yuan}
                            {balance}
                          </Typography.Text>
                          ）
                        </Typography.Text>
                      </Condition>
                      <Condition visible={!!reason}>
                        <Typography.Text>（{reason}）</Typography.Text>
                      </Condition>
                    </Typography.Text>
                  </Flex>
                  {balanceNum < totalAmountNum ? (
                    <Typography.Text>余额不足，请先充值</Typography.Text>
                  ) : null}
                </Flex>
              );
            })}
          </Flex>
        </Flex>
      </Flex>

      <Flex
        gap={8}
        align="center"
        justify="flex-end"
        className="fixed bottom-0 left-[60px] right-0 z-50 border-t border-solid border-fill bg-white px-base py-sm"
      >
        <Button size="large" onClick={handleClose}>
          取消
        </Button>
        <Button size="large" type="primary" onClick={handleClickPay}>
          立即付款
        </Button>
      </Flex>

      <ValidatePasswordModal
        ref={validatePasswordModalRef}
        payAmount={totalAmount}
        onValidateSuccess={handleCheckStandPayment}
        onForgetPassword={handleForgetPassword}
      />

      <FinanceOperateResultModal
        ref={resultModalRef}
        title="支付"
        firstTips={{ success: '支付成功', fail: '支付失败' }}
        subTips={{ success: `${symbols.yuan}${totalAmount}` }}
        onClose={handleClose}
      />
    </EasyCastingBackground>
  );
};

export default EasyCastingCheckStand;
