import { Flex, GoodsImage, Space, Tag } from '@slt/base-ui';
import { PLACEHOLDER } from '@slt/utils';
import { createStyles } from 'antd-style';
import { isNil } from 'lodash-es';
import { AuthStatusTagColor } from '../constants';
import type { ShopTitleInfo } from '../types';

type Props = {
  shopTitleInfo?: ShopTitleInfo;
};

export const ShopTitle = (props: Props) => {
  const { shopTitleInfo } = props;
  const {
    shopLogo,
    shopName = '-',
    authExpireTime = '-',
    authStatusDesc = '-',
    authStatus,
  } = shopTitleInfo || {};
  const { styles } = useStyles();
  return (
    <Flex className={styles.shop_title}>
      <GoodsImage
        src={shopLogo}
        size="middle"
        wrapperClassName="!h-[48px] !w-[48px]"
        className="!h-[48px] !w-[48px] !rounded-[50%]"
        preview={false}
      />
      <Flex vertical justify="space-between" className={styles.shop_info_right}>
        <Space>
          <div className={styles.shop_name}>{shopName}</div>
          {!isNil(authStatus) ? (
            <Tag color={AuthStatusTagColor[authStatus]} className="rounded-sm">
              {authStatusDesc}
            </Tag>
          ) : null}
        </Space>
        <div className={styles.shop_expired}>
          授权到期时间：{authExpireTime || PLACEHOLDER}
        </div>
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token }) => {
  return {
    shop_title: {
      height: 48,
      marginBottom: token.paddingSM,
      marginLeft: token.marginSM,
    },
    shop_info_right: {
      paddingLeft: token.paddingXS,
    },
    shop_name: {
      fontSize: token.fontSizeXL,
    },
    shop_expired: {
      color: token.colorTextDescription,
      fontSize: token.fontSizeSM,
    },
  };
});
