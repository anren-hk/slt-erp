import { Alert, Flex, Tabs, Typography } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LevelPrice } from './levelPrice/LevelPrice';
import SpecialPriceList from './specialPriceList/SpecialPriceList';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { SelectedDimension } from '../goodsInfo/constants';
import { useOpenTaxRate, useTabSearchParams } from '@/store/system';
import { DistributionPriceTabKey } from './constant';

const DistributionPrice = () => {
  const { styles, cx } = useStyles();
  const params = useTabSearchParams();
  const currentKey = params.get('activeKey');

  // 有效的 tab keys
  const validTabKeys = useMemo(
    () =>
      [
        DistributionPriceTabKey.分销特殊价,
        DistributionPriceTabKey.分销等级价,
      ] as string[],
    [],
  );
  const defaultActiveKey: string = DistributionPriceTabKey.分销特殊价;

  // 初始化 activeKey：优先使用 URL 参数（如果存在且有效），否则使用默认值
  const [activeKey, setActiveKey] = useState<string>(() => {
    return currentKey && validTabKeys.includes(currentKey)
      ? currentKey
      : defaultActiveKey;
  });

  // 当 URL 参数变化时，更新 activeKey（仅在有效时）
  useEffect(() => {
    if (currentKey && validTabKeys.includes(currentKey)) {
      setActiveKey(currentKey);
    } else if (!currentKey && !validTabKeys.includes(activeKey)) {
      // 如果当前 activeKey 无效，且没有 URL 参数，则使用默认值
      setActiveKey(defaultActiveKey);
    }
  }, [currentKey, validTabKeys, activeKey, defaultActiveKey]);

  const { openTab } = useOpenTab();
  const openTaxRate = useOpenTaxRate();

  const PRIORITY_TEXT = useMemo(() => {
    return `给客户设置分销价格后，在选品市场展示、订单分销价结算、销售类单据${openTaxRate ? '含税单价' : '折前价格'}取值等地方的价格优先级：`;
  }, [openTaxRate]);

  const toPromotionStrategy = useCallback(() => {
    openTab(routerMap.promotionStrategy.route);
  }, [openTab]);

  const toGoodsInfo = useCallback(() => {
    openTab(routerMap.goodsInfo.route, {
      search: { selectedDimension: SelectedDimension.按规格 },
    });
  }, [openTab]);

  return (
    <>
      <div className="bg-white px-sm pt-sm">
        <Alert
          className="w-full"
          type="info"
          description={
            <Flex vertical>
              <Typography.Text>
                1、{PRIORITY_TEXT}
                <Typography.Text className="text-primary">
                  <Typography.Link underline onClick={toPromotionStrategy}>
                    促销规则-打包促销价
                  </Typography.Link>
                  {' > 当前页-分销特殊价 > '}
                  <Typography.Link underline onClick={toGoodsInfo}>
                    商品信息-商品等级价
                  </Typography.Link>
                  {' > 当前页-分销等级价 > '}
                  <Typography.Link underline onClick={toGoodsInfo}>
                    商品信息-基础分销价
                  </Typography.Link>
                </Typography.Text>
              </Typography.Text>
              <Typography.Text>
                2、给已合作的客户添加特殊价商品后，支持设置是否将该商品自动加入该客户的分销商品管理
              </Typography.Text>
              <Typography.Text>
                3、按公式设置的分销等级价，在价格取值应用时，是根据公式来实时取值计算。如：1级分销价=基础分销价*90%+10，基础分销价当前实时=10，则1级分销价实时取值计算后=19
              </Typography.Text>
            </Flex>
          }
        />
      </div>
      <Flex className="h-full w-full overflow-hidden">
        <Tabs
          activeKey={activeKey}
          className={cx(styles.tabs)}
          items={[
            {
              key: DistributionPriceTabKey.分销特殊价 as string,
              label: '分销特殊价',
              children: <SpecialPriceList />,
            },
            {
              key: DistributionPriceTabKey.分销等级价 as string,
              label: '分销等级价',
              children: <LevelPrice />,
            },
          ]}
          onChange={setActiveKey}
        />
      </Flex>
    </>
  );
};

const useStyles = createStyles(({ css, token, prefixCls }) => ({
  tabs: css`
    width: 100%;
    .${prefixCls}-tabs-nav {
      margin-bottom: 0;
      background-color: ${token.colorWhite};
    }

    .${prefixCls}-tabs-nav-list {
      padding-left: ${token.paddingMD}px;
    }
    .${prefixCls}-tabs-content {
      height: 100%;
      overflow: hidden;
    }
    .${prefixCls}-tabs-tabpane {
      height: 100%;
      overflow: hidden;
    }
  `,
}));

export default DistributionPrice;
