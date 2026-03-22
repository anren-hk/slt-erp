import { OrderStrategyType } from '@/components/biz';
import {
  Alert,
  Condition,
  Flex,
  Tabs,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import { FreeGiftStrategy } from './components/freeGiftStrategy/FreeGiftStrategy';
import { IntelligentAuditStrategy } from './components/intelligentAuditStrategy/IntelligentAuditStrategy';
import { IntelligentExpressStrategy } from './components/intelligentExpressStrategy/IntelligentExpressStrategy';
import { MergeRuleForm } from './components/mergeRuleForm/MergeRuleForm';
import { PretreatmentStrategy } from './components/pretreatmentStrategy/PretreatmentStrategy';
import { SmartSplitWarehouseStrategy } from './components/smartSplitWarehouseStrategy/SmartSplitWarehouseStrategy';
import { SplitOrderStrategy } from './components/splitOrderStrategy/SplitOrderStrategy';
import { useOrderStrategy } from './useOrderStrategy';
import { useUserInfo } from '@/store/system';
import { OrderStrategyScreenContextProvider } from './PageContext';
import { useStyles } from './OrderStrategyScreen.styles';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

const OrderStrategyScreen = () => {
  const {
    tabsItems,
    activeKey,
    tableRef,
    inventoryIntelligenceWarehouseEnable,
    handleTabsChange,
  } = useOrderStrategy();
  const userInfo = useUserInfo();
  const { styles } = useStyles();
  const { openTab } = useOpenTab();

  const renderTabContent = useCallback(() => {
    switch (activeKey) {
      case OrderStrategyType['预处理策略'] + '':
        return <PretreatmentStrategy tableRef={tableRef} />;
      case OrderStrategyType['智能分仓策略'] + '':
        return (
          <SmartSplitWarehouseStrategy
            tableRef={tableRef}
            inventoryIntelligenceWarehouseEnable={
              inventoryIntelligenceWarehouseEnable
            }
          />
        );
      case OrderStrategyType['智能快递策略'] + '':
        return <IntelligentExpressStrategy tableRef={tableRef} />;
      case OrderStrategyType['拆单策略'] + '':
        return <SplitOrderStrategy tableRef={tableRef} />;
      case OrderStrategyType['合并规则'] + '':
        return <MergeRuleForm />;
      case OrderStrategyType['赠品策略'] + '':
        return <FreeGiftStrategy tableRef={tableRef} />;
      case OrderStrategyType['智能审核策略'] + '':
        return <IntelligentAuditStrategy tableRef={tableRef} />;
      default:
        return null;
    }
  }, [activeKey, inventoryIntelligenceWarehouseEnable, tableRef]);

  const alertMessage = useMemo(() => {
    let message: React.ReactNode = '';
    switch (activeKey) {
      case OrderStrategyType['预处理策略'] + '':
        message =
          '如果订单命中预处理策略且设置了仓库或物流公司，则不会再执行智能分仓策略或智能快递策略';
        break;
      case OrderStrategyType['智能分仓策略'] + '':
        message = (
          <Flex vertical>
            <Typography.Text>
              如果订单上已经设置了仓库，则不会再执行智能分仓策略
            </Typography.Text>
            <Typography.Text>
              如果存在多个分仓策略，按优先级从高到低依次执行判断，命中策略后为订单设置相应的仓库
            </Typography.Text>
            <Typography.Text>
              如果没有命中任何分仓策略，自营订单取店铺默认仓库，分销推送的订单取系统默认仓库（账号创建时自动生成的仓库）
            </Typography.Text>
          </Flex>
        );
        break;
      case OrderStrategyType['智能快递策略'] + '':
        message = (
          <Flex vertical>
            <Typography.Text>
              如果订单上已经设置了物流公司，则不会再执行智能快递策略
            </Typography.Text>
            <Typography.Text>
              如果存在多个智能快递策略，按优先级从高到低依次执行判断，命中策略后为订单设置相应的物流公司
            </Typography.Text>
            <Typography.Text>
              如果没有命中任何智能快递策略，自营订单取店铺默认物流公司，分销推送的订单物流公司为空（需手动设置）
            </Typography.Text>
          </Flex>
        );
        break;
      case OrderStrategyType['智能审核策略'] + '':
        message = (
          <>
            <Flex>
              智能审核策略用于将符合策略条件的待审核订单自动审核，需要先在
              <TypographyV2.Link
                onClick={() =>
                  openTab(routerMap.systemConfiguration.route, {
                    search: {
                      activeKey: 'orderSetting',
                    },
                  })
                }
              >
                【系统-系统配置-订单设置】
              </TypographyV2.Link>
              中开启自动审核参数；
            </Flex>
            <Flex>
              存在多个策略时，按优先级从高到低依次执行，订单命中其中任何一个策略都会执行智能审核
            </Flex>
          </>
        );
        break;
      case OrderStrategyType['合并规则'] + '':
        message =
          '通过书链通分销商推送过来的供销/代销订单不支持合并，如需合并请联系分销商撤回推单并自行合并后重新审核推送！';
        break;
      default:
        break;
    }
    return message;
  }, [activeKey, openTab]);

  return (
    <OrderStrategyScreenContextProvider
      value={{
        isOperate: !!userInfo?.showPersonalCenter,
      }}
    >
      <Flex vertical className={styles.order_strategy_screen}>
        <Tabs
          activeKey={activeKey}
          items={tabsItems}
          onChange={handleTabsChange}
        />
        <Condition visible={!!alertMessage}>
          <div className={styles.order_strategy_alert_wrap}>
            <Alert showIcon type="info" description={alertMessage} />
          </div>
        </Condition>
        {renderTabContent()}
      </Flex>
    </OrderStrategyScreenContextProvider>
  );
};

export default OrderStrategyScreen;
