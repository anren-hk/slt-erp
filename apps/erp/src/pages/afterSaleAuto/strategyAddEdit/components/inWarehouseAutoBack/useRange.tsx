import React, { useMemo } from 'react';
import { createStyles } from 'antd-style';
import {
  Space,
  Typography,
  Divider,
  Flex,
  Form,
  GoodsImage,
} from '@slt/base-ui';
import { AUTOMATION_STRATEGY_OPTIONS } from '../../../constant';
import type { PlatformTypeEnum } from '@slt/utils';

interface IUseRangeProps {
  shopTypeList: Array<{
    platformType: PlatformTypeEnum | string;
    shopId: string | number;
    platformLogoUrl: string;
    platformName: string;
  }>;
}

const useStyles = createStyles(({ token }) => ({
  container: {
    backgroundColor: token.colorFillTertiary,
    padding: token.paddingSM,
    fontSize: token.fontSizeSM,
  },
  textValue: {
    flex: 1,
    color: token.colorTextTertiary,
  },
}));

const UseRange: React.FC<IUseRangeProps> = ({ shopTypeList }) => {
  const form = Form.useFormInstance();
  const { styles } = useStyles();
  const type = form.getFieldValue('type');
  const strategy = AUTOMATION_STRATEGY_OPTIONS.find(
    (item) => item.value === type,
  );

  const platformElements = useMemo(() => {
    if (!strategy?.platformCategoryList?.length) {
      return [];
    }

    return strategy.platformCategoryList
      .map((platform) => {
        const matchedPlatforms = shopTypeList?.filter(
          (shop) => shop.platformType === platform,
        );

        if (matchedPlatforms.length === 0) {
          return null;
        }

        return (
          <Flex key={platform} gap={4} align="center">
            {matchedPlatforms.map((shop) => (
              <React.Fragment key={shop.shopId}>
                <GoodsImage
                  preview={false}
                  size={24}
                  src={shop.platformLogoUrl}
                />
                <span>{shop.platformName}</span>
              </React.Fragment>
            ))}
          </Flex>
        );
      })
      .filter(Boolean);
  }, [strategy?.platformCategoryList, shopTypeList]);

  const hasPlatformElements = useMemo(() => {
    return Array.isArray(platformElements) && platformElements.length > 0;
  }, [platformElements]);

  return (
    <Flex gap={8} vertical className={styles.container}>
      <Flex gap={8} vertical={false} align="flex-start">
        <Typography.Text className="leading-[24px]">支持平台</Typography.Text>
        <Flex wrap gap={8} className={styles.textValue}>
          {hasPlatformElements ? platformElements : '-'}
        </Flex>
      </Flex>

      <Flex gap={8} vertical={false} align="center">
        <Typography.Text>执行操作</Typography.Text>
        <Flex className={styles.textValue}>
          {strategy?.operations?.join(',') ?? '-'}
        </Flex>
      </Flex>

      <Flex gap={8} vertical={false} align="center">
        <Typography.Text>售后状态</Typography.Text>
        <Flex gap={8} className={styles.textValue}>
          {strategy?.statusList?.join(',') ?? '-'}
        </Flex>
      </Flex>
    </Flex>
  );
};

export default UseRange;
