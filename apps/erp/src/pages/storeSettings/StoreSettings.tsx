import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Condition,
  Divider,
  Empty,
  Flex,
  Image,
  Typography,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { basicPlatformRolloutSupportTypes } from '@slt/services';
import { createStyles, cx } from 'antd-style';

/**
 * 铺货设置页面
 */
export default function StoreSettings() {
  const { data: supportTypes } = useQuery(basicPlatformRolloutSupportTypes());
  const { styles } = useStyles();

  const { openTab } = useOpenTab();

  const handleOpenTab = (type: string) => {
    openTab(routerMap.storeSettingsDetail.route, {
      tabSearch: {
        platformType: type,
      },
    });
  };

  const handleOpenCategoryMappingTab = (type: string) => {
    openTab(routerMap.platformCategoryMapping.route, {
      tabSearch: {
        platformType: type,
      },
    });
  };

  return (
    <Flex className="h-full w-full bg-white p-base">
      <Flex className="max-h-full w-full overflow-y-auto">
        {supportTypes?.length ? (
          <div className="grid h-xxl w-full grid-cols-4 gap-xs">
            {supportTypes.map((item) => {
              return (
                <Flex
                  vertical
                  justify="space-between"
                  align="center"
                  key={item.key}
                  className={styles.store_item}
                >
                  <Flex
                    vertical
                    justify="center"
                    align="center"
                    gap={8}
                    className="w-full py-xs"
                  >
                    <Image
                      width={48}
                      height={48}
                      src={item.extra}
                      preview={false}
                    />
                    <Typography.Text>{item.value}</Typography.Text>
                  </Flex>
                  <Divider />

                  <Flex align="center" className="w-full">
                    <Typography.Text
                      className={styles.store_item_set}
                      onClick={() => handleOpenTab(item.key)}
                    >
                      铺货设置
                    </Typography.Text>
                    <Condition
                      visible={
                        item.value !== '有赞' ? item.value !== '抖音' : false
                      }
                    >
                      <Divider type="vertical" className="h-[20px]" />
                      <Typography.Text
                        className={styles.store_item_set}
                        onClick={() => handleOpenCategoryMappingTab(item.key)}
                      >
                        平台类目映射
                      </Typography.Text>
                    </Condition>
                  </Flex>
                </Flex>
              );
            })}
          </div>
        ) : (
          <Flex justify="center" align="center" className="h-full w-full">
            <Empty />
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}

const useStyles = createStyles(({ token, prefixCls, css }) => {
  const store_item_set = cx(css`
    padding: ${token.paddingXS}px 0;
    width: 100%;
    text-align: center;
    cursor: pointer;
  `);

  return {
    store_item: css`
      width: 100%;
      border: 1px solid ${token.colorBorder};
      border-radius: ${token.sizeXS}px;

      .${prefixCls}-divider {
        margin: 0;
        border-color: ${token.colorBorder};
      }

      &:hover {
        border-color: ${token.blue};

        .${prefixCls}-divider, .${store_item_set} {
          color: ${token.blue};
          border-color: ${token.blue};
        }
      }
    `,
    store_item_set,
  };
});
