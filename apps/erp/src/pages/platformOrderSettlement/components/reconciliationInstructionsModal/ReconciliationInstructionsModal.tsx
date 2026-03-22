import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Button, Flex, Modal, Typography } from '@slt/base-ui';
import { useCallback } from 'react';

type Props = {
  onShowRulesSetModal: () => void;
};

export const ReconciliationInstructionsModal = (props: Props) => {
  const { onShowRulesSetModal } = props;
  const { openTab } = useOpenTab();

  const handleToPlatformOriginalBill = useCallback(() => {
    openTab(routerMap.platformOriginalBill.route);
  }, [openTab]);

  const handleToBillsProcessingRules = useCallback(() => {
    openTab(routerMap.billsProcessingRules.route);
  }, [openTab]);

  return (
    <Modal
      type="edit"
      title="对账说明"
      okText="确认"
      size="l"
      cancelButtonProps={{ style: { display: 'none' } }}
      trigger={<Button>对账说明</Button>}
      onOk={(cb) => cb?.()}
    >
      <Flex vertical>
        <Typography.Text type="danger">
          核心：对账对的是订单在系统内实际产生的应收（非平台返回的订单原始应收）和平台打款的账单金额是否一致
        </Typography.Text>

        <Flex vertical gap={6}>
          <Typography.Text className="mt-sm text-lg font-[500]">
            一、对账逻辑
          </Typography.Text>
          <Typography.Text>
            每天系统9:00及13:30自动执行一次对账，对账逻辑为：
          </Typography.Text>
          <Typography.Text>
            1、当订单金额/售后金额=账单金额时，即表示对账成功，对账状态=已对账
          </Typography.Text>
          <Typography.Text>
            2、当订单金额/售后金额≠账单金额时，即表示对账不成功，对账状态=对账有差异，记录差异金额，差异金额=账单金额-订单金额
          </Typography.Text>
          <Typography.Text>
            3、当匹配不到账单流水时，则对账状态=未对账；匹配不到账单流水的情况有:
          </Typography.Text>
          <Flex vertical gap={6} className="pl-md">
            <Typography.Text>A.平台未打款</Typography.Text>
            <Typography.Text>
              B.平台打款但系统没有在【平台原始账单】下载账单流水
            </Typography.Text>
            <Typography.Text>
              C.平台打款也已下载账单但账单没有在【平台原始账单】归集到对应的账单项目上
            </Typography.Text>
          </Flex>
        </Flex>

        <Flex vertical gap={6}>
          <Typography.Text type="danger" className="mt-base text-lg font-[500]">
            二、对账前置准备
          </Typography.Text>
          <Typography.Text>【保证账单数据准确】</Typography.Text>
          <Typography.Text>
            1、已下载对应时间段内的
            <Typography.Link onClick={handleToPlatformOriginalBill}>
              【平台原始账单】
            </Typography.Link>
          </Typography.Text>
          <Typography.Text>
            2、确保
            <Typography.Link onClick={handleToPlatformOriginalBill}>
              【平台原始账单】
            </Typography.Link>
            里面的账单流水都归集到了对应的账单项目上；若未归集上可能是未设置账单流水的归集规则或归集规则有误，可以到
            <Typography.Link onClick={handleToBillsProcessingRules}>
              【账单处理规则】
            </Typography.Link>
            去检查和操作
          </Typography.Text>
          <Typography.Text>
            3、检查当前页面的
            <Typography.Link onClick={onShowRulesSetModal}>
              【对账规则设置】
            </Typography.Link>
            是否已补充完善
          </Typography.Text>
        </Flex>

        <Flex vertical gap={6}>
          <Typography.Text className="mt-base text-lg font-[500]">
            三、特殊注意点
          </Typography.Text>
          <Typography.Text>
            1、由于订单的系统应收可能会因为在系统内手工操作修改了商品数量、单价等原因，造成跟平台打款的账单金额不一致；这种情况可以手工进行对账，对账完成后，后续系统会按照系统应收来做核销，而不是按照实际打款的账单金额来做核销，此时可以自动平账
          </Typography.Text>
          <Typography.Text>
            2、订单或售后单核销的时候，会通过生成收款单来收款核销，核销的对象是订单及售后单对应生成的销售出库单及销售退货单，若核销的时候找不到对应生成的销售出库单/销售退货单，则为核销失败；需要去订单处理或售后处理手工操作生成相应的销售出库单及销售退货单后再核销
          </Typography.Text>
        </Flex>
      </Flex>
    </Modal>
  );
};
