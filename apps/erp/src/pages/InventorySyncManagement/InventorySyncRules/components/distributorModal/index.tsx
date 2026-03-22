import { Modal, Typography, Spin, Flex, GoodsImage, Tag } from '@slt/base-ui';
import { useMemo } from 'react';

interface IProps {
  shopOrDistributorList?: any[];
  isAll?: boolean;
}

export const DistributorModal = (props: IProps) => {
  const { shopOrDistributorList = [], isAll } = props;
  const categorizedData: Record<string, any> = useMemo(
    () =>
      shopOrDistributorList?.reduce(
        (acc, item) => {
          const level = item.distributorLevel;
          if (!acc[level]) {
            acc[level] = [];
          }

          acc[level].push(item);
          return acc;
        },
        {} as Record<number, typeof shopOrDistributorList>,
      ),
    [shopOrDistributorList],
  );
  return (
    <Modal
      title="同步分销商"
      type="edit"
      size="xl"
      trigger={
        isAll || !shopOrDistributorList?.length ? (
          <Typography.Text>{isAll ? '全部分销商' : 0}</Typography.Text>
        ) : (
          <Typography.Link>
            {shopOrDistributorList?.length || 0}
          </Typography.Link>
        )
      }
      onBeforeTrigger={async () => Boolean(shopOrDistributorList?.length || 0)}
      onOk={(cb: () => void) => {
        cb();
      }}
    >
      <Spin spinning={false}>
        {Object.entries(categorizedData).map(([platform, data]) => (
          <Flex key={platform} vertical className="mb-lg">
            <Flex align="center" gap={4}>
              <h3>{Number(platform || 0) + 1}级分销商</h3>
              <Tag color="processing">{data?.length}</Tag>
            </Flex>

            <Flex gap={8} className="ml-[28px] mt-[8px]">
              {data?.map((item: any, index: number) => (
                <Typography.Text className="text-text-tertiary" key={index}>
                  {item.merchantCustomName}
                </Typography.Text>
              ))}
            </Flex>
          </Flex>
        ))}
      </Spin>
    </Modal>
  );
};
