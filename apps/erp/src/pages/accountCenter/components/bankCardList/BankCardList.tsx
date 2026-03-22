import {
  BankIcon,
  Condition,
  Flex,
  PlusOutlined,
  Tag,
  Typography,
} from '@slt/base-ui';
import { BankCardTypeEnum, type BankCardListProps } from './BankCardList.types';
import { cx } from 'antd-style';
import { useBankCardList } from './useBankCardList';

const cardBackgroundMap = {
  [BankCardTypeEnum.对公账户]: 'bg-blue-6 bg-opacity-5',
  [BankCardTypeEnum.企业账户]: 'bg-volcano-6 bg-opacity-5',
  [BankCardTypeEnum.信用卡]: 'bg-purple-6 bg-opacity-5',
};

const tagColorMap = {
  [BankCardTypeEnum.对公账户]: 'blue',
  [BankCardTypeEnum.企业账户]: 'volcano',
  [BankCardTypeEnum.信用卡]: 'purple',
};

export const BankCardList = (props: BankCardListProps) => {
  const { list, handleAddBankCard, handleUnbind } = useBankCardList(props);

  return (
    <Flex vertical>
      <Typography.Title level={4} style={{ marginBottom: 12 }}>
        银行卡
        <Typography.Text type="secondary" className="text-lg">
          （{list.length}张）
        </Typography.Text>
      </Typography.Title>
      <Flex wrap="wrap">
        {list.map(
          ({ id, icon, cardType, bankName = '', bankAccountNo = '' }) => (
            <Flex key={id} className="mb-sm h-[116px] w-[300px]">
              <Flex
                gap={8}
                className={cx(
                  'h-full w-[284px] rounded-lg p-base outline-1 hover:outline hover:outline-primary',
                  cardBackgroundMap[cardType as BankCardTypeEnum],
                )}
              >
                <div>
                  <BankIcon type={icon} size={32} />
                </div>
                <Flex vertical className="w-[220px] overflow-hidden">
                  <Flex align="center" className="w-full">
                    <Typography.Text
                      ellipsis={{ tooltip: bankName }}
                      className="mr-xxs w-full text-lg font-[500]"
                    >
                      {bankName}
                    </Typography.Text>
                    <Typography.Link
                      className="flex-shrink-0"
                      onClick={() => handleUnbind(id)}
                    >
                      解绑
                    </Typography.Link>
                  </Flex>
                  <div className="mt-xxs">
                    <Tag color={tagColorMap[cardType as BankCardTypeEnum]}>
                      {cardType ? BankCardTypeEnum[cardType] : ''}
                    </Tag>
                  </div>
                  <Typography.Text className="mt-sm overflow-hidden text-ellipsis whitespace-nowrap text-lg font-[500] text-text-secondary">
                    {bankAccountNo || ''}
                  </Typography.Text>
                </Flex>
              </Flex>
            </Flex>
          ),
        )}
        <Condition visible={list.length < 8}>
          <Flex
            vertical
            gap={6}
            align="center"
            justify="center"
            className="h-[116px] w-[284px] cursor-pointer rounded-lg bg-fill-tertiary text-description outline-1"
            onClick={handleAddBankCard}
          >
            <PlusOutlined className="text-[32px]" />
            <Typography.Text type="secondary">添加银行卡</Typography.Text>
          </Flex>
        </Condition>
      </Flex>
    </Flex>
  );
};
