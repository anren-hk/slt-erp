import { Flex, Modal, Tabs, Typography, type TabsProps } from '@slt/base-ui';
import type { DistributionOnlineResultDTO } from '@slt/services';
import { useEffect, useMemo, useState } from 'react';
import { InfoTypeEnum } from './utils';
import { useStyles } from './styles';
import { CompleteInfoTable } from './CompleteInfoTable';
import { CompleteInfoItemsTab } from './completeInfoItemsTab';
import { UnsatisfiedConditionTab } from './UnsatisfiedConditionTab';
import { AbnormalProductTab } from './AbnormalProductTab';

interface Props {
  type: InfoTypeEnum;
  trigger: JSX.Element;
  data?: DistributionOnlineResultDTO;
}

export const CompleteInfoModal = (props: Props) => {
  const { trigger, data, type } = props;

  const [activeTab, setActiveTab] = useState<InfoTypeEnum>(type);

  const { styles } = useStyles();

  const completeCount = data?.completeInfoCount ?? 0;
  const unsatisfiedConditionCount = data?.unsatisfiedConditionCount ?? 0;
  const abnormalProductCount = data?.abnormalProductCount ?? 0;

  const items: TabsProps['items'] = [
    {
      key: InfoTypeEnum.Complete,
      label: (
        <Flex>
          <Typography.Text className="text-[unset]">资料完善</Typography.Text>
          <Typography.Text className="text-success">
            （{completeCount}）
          </Typography.Text>
        </Flex>
      ),
      children: <CompleteInfoItemsTab data={data?.completeInfoItems ?? []} />,
    },
    {
      key: InfoTypeEnum.UnsatisfiedCondition,
      label: (
        <Flex>
          <Typography.Text className="text-[unset]">
            不满足上架条件
          </Typography.Text>
          <Typography.Text className="text-error">
            （{unsatisfiedConditionCount}）
          </Typography.Text>
        </Flex>
      ),
      children: (
        <UnsatisfiedConditionTab data={data?.unsatisfiedCondition ?? {}} />
      ),
    },
    {
      key: InfoTypeEnum.AbnormalProduct,
      label: (
        <Flex>
          <Typography.Text className="text-[unset]">
            商品存在异常
          </Typography.Text>
          <Typography.Text className="text-error">
            （{abnormalProductCount}）
          </Typography.Text>
        </Flex>
      ),
      children: <AbnormalProductTab data={data?.abnormalProductItem ?? {}} />,
    },
  ];

  const handleTabChange = (key: string) => {
    setActiveTab(key as InfoTypeEnum);
  };

  return (
    <Modal
      className={styles.completeInfoModal}
      size="xl"
      type="edit"
      title="资料完善"
      footer={false}
      trigger={trigger}
      onBeforeTrigger={() => {
        setActiveTab(type);
        return true;
      }}
    >
      <Flex className="h-[40vh]">
        <Tabs
          className="w-full"
          items={items}
          activeKey={activeTab}
          onChange={handleTabChange}
        />
      </Flex>
    </Modal>
  );
};
