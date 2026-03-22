import React, { useMemo } from 'react';
import { useDistributeFundsMgmt } from './useDistributeFundsMgmt';
import {
  Button,
  Flex,
  InputNumber,
  LeftOutlined,
  SysTooltip,
  Tag,
  Typography,
} from '@slt/base-ui';
import { WithdrawModal } from '../accountCenter/components/withdrawModal/WithdrawModal';
import { WithdrawCalledPageCode } from '../accountCenter/components/withdrawModal/data';
import { PaymentRecordsModal } from './components/paymentRecordsModal/PaymentRecordsModal';
import type { MemberDistributionAccountDTO } from '@slt/services';

/** 分销资金管理 */
const DistributeFundsMgmt = () => {
  const {
    distributeFundsInfo,
    setRatioLoading,
    loanValue,
    setLoanValue,
    handleSetRatio,
    handleQueryDistributeFundsInfo,
    handleUpdateWithdrawRule,
    handleValidateForgetPassword,
    handleQueryWithdrawInfo,
  } = useDistributeFundsMgmt();

  const { coreSupplierInfo, distributorInfos } = useMemo(() => {
    return {
      coreSupplierInfo: distributeFundsInfo?.find(
        (item) => !!item?.defaultAccount,
      ) as MemberDistributionAccountDTO,
      distributorInfos: distributeFundsInfo?.filter(
        (item) => !item?.defaultAccount,
      ),
    };
  }, [distributeFundsInfo]);

  return (
    <Flex
      justify="center"
      align="center"
      className="h-full w-full overflow-hidden bg-white py-lg"
    >
      <Flex
        id="wrap_container"
        justify="space-between"
        className="relative h-full w-full max-w-[1200px] overflow-hidden"
      >
        <Flex
          justify="center"
          align="center"
          id="main_node"
          className="relative my-auto h-[188px] w-[430px] pr-[10px]"
        >
          <span className="absolute right-[-14px] top-[83px]">
            <LeftOutlined style={{ color: '#E5E6EB', fontSize: 20 }} />
          </span>
          <Flex
            vertical
            className="h-[188px] w-[430px] rounded-lg bg-fill-tertiary p-base"
          >
            <Flex align="center" gap={8}>
              <Typography.Text className="text-lg font-[500]">
                {coreSupplierInfo?.bindAcctName || ''}
              </Typography.Text>
              <Tag color="gold">核心供应商</Tag>
            </Flex>
            <Typography.Text className="mt-xxs">
              <Typography.Text className="text-text-secondary">
                银行账号：
              </Typography.Text>
              {coreSupplierInfo?.bindAcctNo || ''}
            </Typography.Text>
            <Typography.Text
              className="mt-xs text-[24px] font-[700] leading-[28px] text-blue-6"
              ellipsis={{ tooltip: coreSupplierInfo?.availableBalance }}
            >
              {coreSupplierInfo?.availableBalance || '0.00'}
            </Typography.Text>
            <Typography.Text className="mt-xxs">可用余额（元）</Typography.Text>
            <Flex align="center" justify="space-between" className="mt-ms">
              <Flex gap={16} align="center">
                <SysTooltip title="分销店铺资金预付货款到核心供应商">
                  贷款划拨
                </SysTooltip>
                <InputNumber
                  precision={0}
                  min={80}
                  max={100}
                  value={loanValue}
                  className="max-w-[160px]"
                  formatter={(value) => `${value}%`}
                  onChange={(value) => setLoanValue(Number(value) || 0)}
                />
              </Flex>
              <Button
                type="primary"
                className="w-[108px]"
                loading={setRatioLoading}
                onClick={handleSetRatio}
              >
                确定
              </Button>
            </Flex>
          </Flex>
        </Flex>

        <div
          id="scroll_container"
          className="relative h-full overflow-x-hidden overflow-y-scroll pr-lg"
        >
          {distributorInfos?.map((item, idx) => {
            const {
              bindAcctName = '',
              bindAcctNo = '',
              availableBalance = '0.00',
            } = item;
            return (
              <Flex
                key={idx}
                vertical
                id={`node${idx + 1}`}
                className="mb-base w-[380px] rounded-lg bg-fill-tertiary p-base"
              >
                <Flex align="center" gap={8}>
                  <Typography.Text className="text-lg font-[500]">
                    {bindAcctName}
                  </Typography.Text>
                  <Tag color="blue">分销店铺</Tag>
                </Flex>
                <Typography.Text className="mt-xxs">
                  <Typography.Text className="text-text-secondary">
                    银行账号：
                  </Typography.Text>
                  {bindAcctNo}
                </Typography.Text>
                <Typography.Text
                  className="mt-xs text-[24px] font-[700] leading-[28px]"
                  ellipsis={{ tooltip: availableBalance }}
                >
                  {availableBalance}
                </Typography.Text>
                <Typography.Text className="mt-xxs">
                  可用余额（元）
                </Typography.Text>
                <Flex gap={8} justify="flex-end">
                  <PaymentRecordsModal record={item} />
                  <WithdrawModal
                    freeCharge
                    pageCode={WithdrawCalledPageCode.DistributionAmountsMgmt}
                    enterpriseName={bindAcctName}
                    onVerificationBeforeOperate={() => true}
                    onReloadBalance={handleQueryDistributeFundsInfo}
                    onUpdateWithdrawRule={handleUpdateWithdrawRule}
                    onValidateForgetPassword={handleValidateForgetPassword}
                    onQueryWithdrawInfo={() =>
                      handleQueryWithdrawInfo(bindAcctName)
                    }
                  >
                    <Button type="primary" size="small">
                      余额提取
                    </Button>
                  </WithdrawModal>
                </Flex>
              </Flex>
            );
          })}
        </div>
      </Flex>
    </Flex>
  );
};

export default DistributeFundsMgmt;
