import { Modal, Typography, Spin, Flex, GoodsImage, Tag } from '@slt/base-ui';
import {
  basicShopPullDownShow,
  type BasicShopPullDownShowDTO,
} from '@slt/services';
import { useCallback, useState } from 'react';
import { useMutation } from '@slt/net-query';

interface IProps {
  shopIds: string[];
  trigger?: React.ReactNode;
  title?: string;
}

export const ShowShopOrDistributorModal = (props: IProps) => {
  const { shopIds, trigger, title } = props;
  const { mutate: shopOrDistributorList, isMutating } = useMutation(
    basicShopPullDownShow,
  );
  const [shopList, setShopList] = useState<BasicShopPullDownShowDTO[]>([]);
  const handInit = useCallback(async () => {
    if (shopIds?.length) {
      const res = await shopOrDistributorList({});
      if (res.success) {
        const filteredShopList = res.data?.filter((platform) => {
          return platform.shopVOList?.some((shop) =>
            shopIds?.includes(shop.id),
          );
        });
        setShopList(filteredShopList || []);
        return true;
      }
      return false;
    }
    return false;
  }, [shopOrDistributorList, shopIds]);
  return (
    <Modal
      title={title || '同步店铺'}
      type="edit"
      size="xl"
      onBeforeTrigger={handInit}
      trigger={
        trigger || (
          <Typography.Link
            className={shopIds.length ? 'text-link' : 'text-text-secondary'}
          >
            {shopIds.length}
          </Typography.Link>
        )
      }
      onOk={(cb: () => void) => {
        cb();
      }}
    >
      <Spin spinning={isMutating}>
        {shopList.map((platform) => (
          <Flex key={platform.platformType} vertical className="mb-lg">
            <Flex align="center" gap={4}>
              <GoodsImage
                src={platform?.platformImage || ''} // 非空检查
                size="small"
                alt={`${platform?.platformName} Logo`}
                className="border-rad h-[18px] w-[18px]"
              />
              <h3>{platform?.platformName}</h3>
              <Tag color="processing">{platform?.shopVOList?.length || 0}</Tag>
            </Flex>

            <Flex gap={8} className="ml-[28px] mt-[8px]">
              {platform?.shopVOList?.map((item: any, index: number) => (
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
