import { Modal, Typography, Spin, Flex, GoodsImage, Tag } from '@slt/base-ui';
import { PlatformTypeEnum } from '@slt/utils';
import { useMemo } from 'react';

interface IProps {
  shopOrDistributorList?: any[];
  isAll?: boolean;
}

export const ShowShopOrDistributorModal = (props: IProps) => {
  const { shopOrDistributorList, isAll } = props;

  const categorizedData: Record<string, any> = useMemo(
    () =>
      shopOrDistributorList?.reduce(
        (acc, item) => {
          const platformType = PlatformTypeEnum[item.platformType];
          if (!acc[platformType]) {
            acc[platformType] = {
              name: platformType,
              logoUrl: item.platformLogoUrl || '',
              items: [],
            };
          }

          acc[platformType].items.push(item);
          return acc;
        },
        {} as Record<
          keyof typeof PlatformTypeEnum,
          { name: string; logoUrl: string; items: any[] }
        >,
      ) || {},
    [shopOrDistributorList],
  );

  return (
    <Modal
      title="同步店铺"
      type="edit"
      size="xl"
      onBeforeTrigger={async () =>
        Boolean(shopOrDistributorList?.length || 0) && !isAll
      }
      trigger={
        isAll || !shopOrDistributorList?.length ? (
          <Typography.Text>
            {shopOrDistributorList?.length === 0 ? '0' : '全部店铺'}
          </Typography.Text>
        ) : (
          <Typography.Link>{shopOrDistributorList?.length}</Typography.Link>
        )
      }
      onOk={(cb: () => void) => {
        cb();
      }}
    >
      <Spin spinning={false}>
        {Object.entries(categorizedData).map(([platform, data]) => (
          <Flex key={platform} vertical className="mb-lg">
            <Flex align="center" gap={4}>
              <GoodsImage
                src={data?.logoUrl || ''} // 非空检查
                size="small"
                alt={`${data?.name} Logo`}
                className="border-rad h-[18px] w-[18px]"
              />
              <h3>{data?.name}</h3>
              <Tag color="processing">{data?.items?.length || 0}</Tag>
            </Flex>

            <Flex gap={8} className="ml-[28px] mt-[8px]">
              {data?.items?.map((item: any, index: number) => (
                <Typography.Text className="text-text-tertiary" key={index}>
                  {item.shopName}
                </Typography.Text>
              ))}
            </Flex>
          </Flex>
        ))}
      </Spin>
    </Modal>
  );
};
