import { Flex, Space } from '@slt/base-ui';
import type { PrintOrderInfoProps } from '../types';

type Props = {
  printOrderInfo: PrintOrderInfoProps | null;
};

/**打印前信息展示 */
export const PrintOrderInfo = (props: Props) => {
  const { printOrderInfo } = props;
  const { totalCount, logisticsCountMap } = printOrderInfo || {};

  const logisticsList = logisticsCountMap ? Object.keys(logisticsCountMap) : [];

  return (
    <Flex className="text-base" vertical>
      <div className="mb-sm">打印订单数：{totalCount || 0}</div>
      {logisticsList?.length > 0 ? (
        <Space size={[48, 12]} wrap>
          {logisticsList.map((item: string) => {
            return (
              <span key={item}>
                {item?.trim()}：{logisticsCountMap?.[item]}
              </span>
            );
          })}
        </Space>
      ) : null}
    </Flex>
  );
};
