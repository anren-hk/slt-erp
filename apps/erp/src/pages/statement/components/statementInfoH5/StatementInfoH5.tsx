import { StatementTypeEnum, type StatementInfoProps } from '../../types';
import { useStatementInfo } from '../../hooks/useStatementInfo';
import { StatementDetailContextContextProvider } from '../../utils/PageContext';
import { createStyles } from 'antd-style';
import { ReceiptWatermark } from '@/components/biz';
import { BillOperations } from './BillOperations';
import { BillInfo } from './billInfo/BillInfo';
import { GoodInfo } from './goodInfo/GoodInfo';
import { OtherInfo } from './OtherInfo';
import { Flex, FullSpin, Tabs } from '@slt/base-ui';
import { StatementBillStatusType } from '@slt/utils';
import { TopAlert } from '../statementInfo/TopAlert';

export const StatementInfoH5 = (props: StatementInfoProps) => {
  const {
    diffData,
    type,
    billId,
    infoType,
    billInfoData,
    activeKey,
    isLoading,
    containReceiverInfo,
    refreshTableRef,
    goodsHeaderStatisticsData,
    getGoodsHeaderStatistics,
    reload,
    setActiveKey,
    handleTabChange,
    handleCheckRemove,
  } = useStatementInfo(props);

  const tabItems = [
    {
      label: '账单信息',
      key: 'billInfo',
      children: <BillInfo type={type} isLoading={isLoading} />,
    },
    {
      label: type === StatementTypeEnum.客户 ? '商品应收' : '商品应付',
      key: 'goods',
      children: <GoodInfo type={type} infoType={infoType} />,
    },
    {
      label:
        type === StatementTypeEnum.客户 ? '其他应收及调账' : '其他应付及调账',
      key: 'other',
      children: <OtherInfo type={type} infoType={infoType} />,
    },
  ];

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
        <div className={styles.statement_info_div}>
          {billInfoData.statementStatus === StatementBillStatusType.待核实 ? (
            <TopAlert isH5 diffData={diffData} type={type} />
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
              textSize={80}
              topSize={112}
              rightSize={12}
              showWatermark
              sceneType="statement"
              billStatus={billInfoData?.statementStatus}
            />
            <Tabs
              className={cx('mt-xs h-full flex-1 bg-white', styles.tabs)}
              activeKey={activeKey}
              onChange={handleTabChange}
              items={tabItems}
            />
          </Flex>
        </div>
      ) : (
        <FullSpin spinning={!billInfoData} />
      )}
    </StatementDetailContextContextProvider>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  tabs: css`
    .ant-tabs-nav {
      background-color: ${token.colorBgContainer};
      position: sticky;
      top: 0;
      z-index: 100;
      margin-bottom: 0;
      .ant-tabs-nav-wrap {
        width: 100%;
        justify-content: space-around;
      }
    }
  `,
  statement_info_div: css`
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: ${token.colorFillTertiary};
  `,
}));
