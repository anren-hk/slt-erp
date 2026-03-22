import { useAccountRecharge } from './useAccountRecharge';
import type {
  AccountRechargeProps,
  IProcessList,
} from './AccountRecharge.types';
import { PLACEHOLDER } from '@slt/utils';
import {
  Button,
  Condition,
  CopyOutlined,
  Flex,
  Modal,
  Spin,
  Tooltip,
  Typography,
  type IOption,
} from '@slt/base-ui';
import { symbols } from '@slt/base-utils';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css }) => {
  return {
    actionModal: css`
      .ant-modal-content {
        padding: 0;
      }

      .ant-modal-header {
        padding: 12px 24px 12px;
        margin: 0;
        background: url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/resource/13/49_76e4522ad61d-4614-a851-e0c9d0104f0e.jpg')
          no-repeat;
        background-size: 100% 100%;

        &::after {
          display: none;
        }
      }

      .ant-modal-body {
        padding: 20px 24px 24px;
        border-radius: 16px;
        background-color: #fff;
      }

      .ant-modal-close {
        color: #fff;
      }
    `,
  };
});

/** 结算-账户中心-充值弹框 */
export const AccountRecharge = (props: AccountRechargeProps) => {
  const {
    loading,
    processList,
    rechargeInfo,
    copyText,
    handleBeforeModalShow,
  } = useAccountRecharge(props);
  const {
    availableBalance, // 余额
    realName = PLACEHOLDER, // 名字
    mobile = PLACEHOLDER, // 手机号
  } = rechargeInfo || {};

  const { styles } = useStyles();

  return (
    <Modal
      title={
        <Flex vertical>
          <Typography.Text className="mb-[2px] text-[24px] font-strong leading-8 text-white">
            安全&nbsp;·&nbsp;便捷&nbsp;·&nbsp;无限额
          </Typography.Text>
          <Typography.Text className="text-base text-white">
            任意银行可完成转账&nbsp;充值不限额度
          </Typography.Text>
        </Flex>
      }
      trigger={
        <Button type="primary" className="mb-xxs h-[32px] w-[116px]">
          充值
        </Button>
      }
      type="edit"
      size="m"
      className={styles.actionModal}
      destroyOnClose
      footer={false}
      onBeforeTrigger={handleBeforeModalShow}
    >
      <Spin spinning={loading}>
        <Typography.Text className="text-base font-[500]">
          线下充值
        </Typography.Text>
        <Flex className="py-xs">
          <Flex vertical gap={8} className="w-1/2">
            <Typography.Text className="text-base">充值账户</Typography.Text>
            <Flex align="center" gap={12}>
              <Tooltip title={realName}>
                <Typography.Text className="max-w-[142px] truncate text-base">
                  {realName}
                </Typography.Text>
              </Tooltip>
              <div className="h-base w-[1px] bg-[#6134004D]" />
              <Typography.Text className="text-lg">{mobile}</Typography.Text>
            </Flex>
          </Flex>
          <Flex vertical gap={8} className="w-1/2">
            <Typography.Text className="text-base">
              账户余额（元）
            </Typography.Text>
            <Typography.Text className="text-[20px] leading-[24px] text-volcano-6">
              {availableBalance
                ? `${symbols.yuan}${availableBalance}`
                : PLACEHOLDER}
            </Typography.Text>
          </Flex>
        </Flex>
        <Flex
          vertical
          gap={12}
          className="rounded-sm bg-control-item px-sm py-xs"
        >
          <Typography.Text>简单三步即可完成</Typography.Text>
          {processList.map((processItem: IProcessList, idx: number) => {
            return (
              <Flex key={processItem.title}>
                <Typography.Text className="text-text-secondary">
                  {idx + 1}.&nbsp;
                </Typography.Text>
                <div>
                  <Flex gap={8} align="center">
                    <Typography.Text className="text-text-secondary">
                      {processItem.title}
                    </Typography.Text>
                    <Condition visible={!!processItem.copy}>
                      <Typography.Link
                        onClick={() => {
                          copyText(
                            processItem.content.map((item) => item.value),
                          );
                        }}
                      >
                        <CopyOutlined className="mr-[2px]" />
                        全部
                      </Typography.Link>
                    </Condition>
                  </Flex>
                  {processItem.content.length > 0 ? (
                    <div className="mt-xs">
                      {processItem.content.map((labelItem: IOption) => {
                        return (
                          <Flex key={labelItem.label} align="center" gap={8}>
                            <Typography.Text>{labelItem.label}</Typography.Text>
                            <Typography.Text className="font-[500]">
                              {labelItem.value}
                            </Typography.Text>
                            {labelItem.copy ? (
                              <CopyOutlined
                                className="cursor-pointer !text-blue-6"
                                onClick={() =>
                                  copyText([String(labelItem.value)])
                                }
                              />
                            ) : null}
                          </Flex>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </Flex>
            );
          })}
        </Flex>
      </Spin>
    </Modal>
  );
};
