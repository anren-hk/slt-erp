import {
  Avatar,
  Button,
  Condition,
  Empty,
  Flex,
  FullSpin,
  RedoOutlined,
  Tag,
  Typography,
} from '@slt/base-ui';
import { PayPasswordStatus, VerificationStatus } from './data';
import { useAccountCenter } from './useAccountCenter';
import { AccountRecharge } from './components/accountRecharge/AccountRecharge';
import { WithdrawModal } from './components/withdrawModal/WithdrawModal';
import { BankCardList } from './components/bankCardList/BankCardList';
import { RealNameInfo } from './components/realNameInfo/RealNameInfo';
import { ElectronicBankInfo } from './components/electronicBankInfo/ElectronicBankInfo';
import { ModifyPayPasswordModal } from './components/modifyPayPasswordModal/ModifyPayPasswordModal';
import { FindPasswordModal } from './components/findPasswordModal/FindPasswordModal';
import { SubscribeWeEasyManagementModal } from './components/subscribeWeEasyManagementModal/SubscribeWeEasyManagementModal';
import { SetPayPasswordModal } from './components/setPayPasswordModal/SetPayPasswordModal';

const AccountCenter = () => {
  const {
    memberDetail,
    queryDetailLoading,
    balanceInfo,
    unSetRealName,
    verifiedRealName,
    setPayPasswordModalRef,
    weEasyMgmtModalRef,
    findPasswordModalRef,
    handleJumpToTransactionMgmt,
    handleJumpToIncomeExpenditure,
    handleQueryBalanceDetail,
    handleJumpToRealNameAuthentication,
    handleQueryAccountDetail,
    handleVerificationBeforeOperate,
    handleShowWeEasyMgmtModal,
    handleQueryWithdrawInfo,
    handleClickRealNameAuth,
  } = useAccountCenter();

  return (
    <>
      <FullSpin spinning={queryDetailLoading} />
      <Flex
        vertical
        gap={8}
        className="h-full w-full overflow-hidden px-xs pt-xs"
      >
        <Flex
          align="center"
          className="w-full rounded-sm bg-white px-sm py-base"
          style={{
            background:
              'linear-gradient(180deg, rgb(228, 240, 255) 0%, rgb(255, 255, 255) 40%)',
          }}
        >
          <Flex gap={10} align="center" className="flex-1">
            <Avatar size={54} />
            <Flex flex={1} vertical gap={2}>
              <Flex className="w-full" gap={8} align="center">
                <Typography.Text
                  className="!max-w-[260px] text-lg font-[500]"
                  ellipsis={{ tooltip: memberDetail?.userName }}
                >
                  {memberDetail?.userName || ''}
                </Typography.Text>

                <Condition visible={Boolean(memberDetail)}>
                  <Condition
                    visible={
                      memberDetail?.verificationStatus ===
                        VerificationStatus.开户失败 ||
                      memberDetail?.verificationStatus ===
                        VerificationStatus.预校验失败
                    }
                  >
                    <Tag color="red" className="!flex items-center">
                      实名失败
                    </Tag>
                    <Typography.Link
                      className="flex-shrink-0"
                      onClick={handleClickRealNameAuth}
                    >
                      去实名
                    </Typography.Link>
                  </Condition>
                  <Condition
                    visible={
                      memberDetail?.verificationStatus ===
                      VerificationStatus.未认证
                    }
                  >
                    <Tag>未实名</Tag>
                    <Typography.Link
                      className="flex-shrink-0"
                      onClick={handleClickRealNameAuth}
                    >
                      去实名
                    </Typography.Link>
                  </Condition>
                  <Condition
                    visible={
                      memberDetail?.verificationStatus ===
                      VerificationStatus.认证通过
                    }
                  >
                    <Tag color="cyan">已实名</Tag>
                  </Condition>
                  <Condition
                    visible={
                      memberDetail?.verificationStatus ===
                      VerificationStatus.待确认授权支付协议
                    }
                  >
                    <Tag color="volcano">
                      <div className="flex items-center">实名认证中</div>
                    </Tag>
                    <Typography.Link
                      className="flex-shrink-0"
                      onClick={handleShowWeEasyMgmtModal}
                    >
                      待确认授权支付协议
                    </Typography.Link>
                  </Condition>
                  <Condition
                    visible={
                      memberDetail?.verificationStatus ===
                      VerificationStatus.预校验成功
                    }
                  >
                    <Tag color="volcano">
                      <div className="flex items-center">实名认证中</div>
                    </Tag>
                    <Typography.Link
                      className="flex-shrink-0"
                      onClick={handleShowWeEasyMgmtModal}
                    >
                      去开户
                    </Typography.Link>
                  </Condition>
                  <Condition
                    visible={
                      memberDetail?.verificationStatus ===
                      VerificationStatus.待预校验完成
                    }
                  >
                    <Tag color="volcano">
                      <div className="flex items-center">实名认证中</div>
                    </Tag>
                  </Condition>
                </Condition>
              </Flex>
              <Flex align="center" gap={32}>
                <Typography.Text type="secondary">
                  会员ID：{memberDetail?.memberCode || ''}
                </Typography.Text>
                <Typography.Text type="secondary">
                  手机号：{memberDetail?.mobile || ''}
                </Typography.Text>
              </Flex>
              <Condition
                visible={
                  memberDetail?.payPasswordStatus !==
                  PayPasswordStatus.未设置支付密码
                }
              >
                <Flex gap={16}>
                  <ModifyPayPasswordModal
                    mobile={memberDetail?.mobile || ''}
                    onVerificationBeforeOperate={
                      handleVerificationBeforeOperate
                    }
                  />
                  <FindPasswordModal
                    ref={findPasswordModalRef}
                    mobile={memberDetail?.mobile || ''}
                    onVerificationBeforeOperate={
                      handleVerificationBeforeOperate
                    }
                  />
                </Flex>
              </Condition>
            </Flex>
          </Flex>
          <div className="h-[48px] w-[1px] bg-primary-border" />
          <Flex className="w-3/5 px-[70px]" justify="space-between">
            <Flex vertical gap={4}>
              <Flex align="center">
                账户余额（元）
                <RedoOutlined
                  className="cursor-pointer"
                  onClick={handleQueryBalanceDetail}
                />
              </Flex>
              <Typography.Text className="text-[24px] font-strong leading-[28px] text-text">
                {balanceInfo?.balance?.toString() || '0.00'}
              </Typography.Text>
              <Flex gap={10}>
                <Typography.Link
                  className="mr-[10px]"
                  onClick={handleJumpToTransactionMgmt}
                >
                  交易管理
                </Typography.Link>
                <Typography.Link
                  className="mr-[10px]"
                  onClick={handleJumpToIncomeExpenditure}
                >
                  收支明细
                </Typography.Link>
              </Flex>
            </Flex>

            <Flex vertical gap={4}>
              <Typography.Text>冻结余额（元）</Typography.Text>
              <Typography.Text className="text-[24px] font-strong leading-[28px] text-text">
                {balanceInfo?.frozenBalance?.toString() || '0.00'}
              </Typography.Text>
              <div className="h-[20px]" />
            </Flex>

            <Condition visible={balanceInfo?.settleBalance !== undefined}>
              <Flex vertical gap={4}>
                <Typography.Text>待结算余额（元）</Typography.Text>
                <Typography.Text className="text-[24px] font-strong leading-[28px] text-text">
                  {balanceInfo?.settleBalance?.toString() || '0.00'}
                </Typography.Text>
                <div className="h-[20px]" />
              </Flex>
            </Condition>
            <Flex vertical className="">
              <AccountRecharge
                onVerificationBeforeOperate={handleVerificationBeforeOperate}
              />
              <WithdrawModal
                enterpriseName={memberDetail?.realName || ''}
                onQueryWithdrawInfo={handleQueryWithdrawInfo}
                onReloadBalance={handleQueryBalanceDetail}
                onVerificationBeforeOperate={handleVerificationBeforeOperate}
                onValidateForgetPassword={() => {
                  findPasswordModalRef.current?.onShow();
                }}
              >
                <Button className="h-[32px] w-[116px]">提现</Button>
              </WithdrawModal>
            </Flex>
          </Flex>
        </Flex>
        <Condition visible={verifiedRealName}>
          <Flex
            vertical
            flex={1}
            gap={24}
            className="overflow-y-auto bg-white p-sm"
          >
            <BankCardList
              list={memberDetail?.bankCards || []}
              enterpriseName={memberDetail?.realName}
              onUnbind={handleQueryAccountDetail}
              onVerificationBeforeOperate={handleVerificationBeforeOperate}
            />
            <ElectronicBankInfo memberDetail={memberDetail} />
            <RealNameInfo memberDetail={memberDetail} />
          </Flex>
        </Condition>
        <Condition visible={unSetRealName}>
          <Flex
            flex={1}
            justify="center"
            align="center"
            className="overflow-hidden bg-white"
          >
            <Empty
              description={
                <Typography.Text type="secondary">
                  请先完成
                  <Typography.Link onClick={handleClickRealNameAuth}>
                    实名认证
                  </Typography.Link>
                </Typography.Text>
              }
            />
          </Flex>
        </Condition>
      </Flex>

      <SetPayPasswordModal
        ref={setPayPasswordModalRef}
        onCallback={handleQueryAccountDetail}
      />

      <SubscribeWeEasyManagementModal
        ref={weEasyMgmtModalRef}
        failButtonText="重新认证"
        onFailed={handleJumpToRealNameAuthentication}
        onFinish={() => {
          void handleQueryAccountDetail();
          weEasyMgmtModalRef.current?.onCancel();
        }}
      />
    </>
  );
};

export default AccountCenter;
