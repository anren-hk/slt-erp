import { Flex, Tag, Typography } from '@slt/base-ui';
import { CommodityType } from '@slt/utils';
import { createStyles } from 'antd-style';
import type { PropsWithChildren } from 'react';
import { useMemo } from 'react';

export type CommodityTypeLabelProps = {
  type: CommodityType;
};

export const CommodityTypeLabel = (
  props: PropsWithChildren<CommodityTypeLabelProps>,
) => {
  const { children, type } = props;

  const color = useMemo(() => {
    if (type === CommodityType.自发商品) {
      return 'blue';
    }
    return 'green';
  }, [type]);

  const { styles } = useStyle();

  return (
    <Flex gap="small" className={styles.container}>
      <Typography.Text ellipsis>{children}</Typography.Text>
      <Tag color={color} className={styles.tag}>
        {type}
      </Tag>
    </Flex>
  );
};

const useStyle = createStyles(({ token }) => {
  return {
    container: {
      width: '100%',
    },
    tag: {
      padding: `0 ${token.paddingXXS}px`,
    },
  };
});
