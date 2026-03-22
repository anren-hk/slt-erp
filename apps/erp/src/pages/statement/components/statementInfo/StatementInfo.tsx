import { Flex, FullSpin, Tabs } from '@slt/base-ui';
import type { StatementInfoProps } from '../../types';
import { useStatementInfo } from '../../hooks/useStatementInfo';
import { StatementDetailContextContextProvider } from '../../utils/PageContext';
import { createStyles } from 'antd-style';
import { ReceiptWatermark } from '@/components/biz';
import { BillOperations } from './BillOperations';
import { TopAlert } from './TopAlert';
import { StatementBillStatusType } from '@slt/utils';

export const StatementInfo = (props: StatementInfoProps) => {
  const {
    diffData,
    type,
    billId,
    tabItems,
    infoType,
    activeKey,
    billInfoData,
    containReceiverInfo,
    refreshTableRef,
    goodsHeaderStatisticsData,
    getGoodsHeaderStatistics,
    reload,
    handleTabChange,
    setActiveKey,
    handleCheckRemove,
  } = useStatementInfo(props);

  const { styles, cx } = useStyles();

  return (
    <StatementDetailContextContextProvider
      value={{
        billId,
        billInfoData,
        reload,
        containReceiverInfo,
        setActiveKey,
        refreshTableRef,
        goodsHeaderStatisticsData,
        getGoodsHeaderStatistics,
        handleCheckRemove,
      }}
    >
      {billInfoData ? (
        <Flex vertical className="h-full w-full">
          {billInfoData.statementStatus === StatementBillStatusType.待核实 ? (
            <TopAlert diffData={diffData} type={type} />
          ) : null}
          <Flex vertical className="relative h-full w-full">
            <BillOperations
              infoType={infoType}
              billId={billId}
              type={type}
              billInfoData={billInfoData}
              reload={reload}
            />
            <ReceiptWatermark
              showWatermark
              sceneType="statement"
              billStatus={billInfoData?.statementStatus}
              topSize={56}
            />
            <Flex className={cx(styles.tabs)}>
              <Tabs
                className="h-full w-full"
                activeKey={activeKey}
                destroyInactiveTabPane
                tabPosition="left"
                onChange={handleTabChange}
                items={tabItems}
              />
            </Flex>
          </Flex>
        </Flex>
      ) : (
        <FullSpin spinning={!billInfoData} />
      )}
    </StatementDetailContextContextProvider>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  tabs: css`
    padding-top: 12px;
    flex: 1;
    height: 100%;
    border-top: 1px solid ${token.colorBorder};
    background-color: ${token.colorWhite};

    .ant-tabs {
      .ant-tabs-content {
        height: 100%;

        .ant-tabs-tabpane-active {
          padding: 0;
          height: 100%;
        }
      }
    }
  `,
}));
