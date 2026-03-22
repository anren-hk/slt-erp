import { Flex, Modal, Typography } from '@slt/base-ui';
import { PlatformTypeEnum } from '@slt/utils';

export enum StoreSettingsTypeEnum {
  '抖音' = `${PlatformTypeEnum.抖音}`,
  '淘宝' = `${PlatformTypeEnum.淘宝}`,
  '京东' = `${PlatformTypeEnum.京东}`,
  '有赞' = `${PlatformTypeEnum.有赞}`,
  '小红书' = `${PlatformTypeEnum.小红书}`,
  '微信小店' = `${PlatformTypeEnum.视频号小店}`,
  '快手' = `${PlatformTypeEnum.快手}`,
  '拼多多' = `${PlatformTypeEnum.拼多多}`,
  '天猫' = `${PlatformTypeEnum.天猫}`,
}

export const isSyncUpdateData = (): Promise<boolean> => {
  return new Promise((resolve) => {
    Modal.confirm({
      title: '温馨提示',
      icon: null,
      content: (
        <Flex vertical>
          <Typography.Text>是否一并更新铺货资料中的相关内容？</Typography.Text>
          <Typography.Text className="text-description">
            更新的内容为商品规格的售价和库存，如果没有取到相关的售价设定的计算价格或者计算出来的价格超过可输入价格范围，则不会更新原有价格。
          </Typography.Text>
        </Flex>
      ),
      cancelText: '不更新保存',
      okText: '更新并保存',
      onOk: () => {
        resolve(true);
      },
      onCancel: () => {
        resolve(false);
      },
    });
  });
};
