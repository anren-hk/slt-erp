import { Alert, Flex, Typography } from '@slt/base-ui';
import {
  StatementInfoTypeEnum,
  StatementTypeEnum,
  type StatementInfoType,
  type StatementType,
} from '../../types';
import {
  OTHER_PAYABLE_ALERT,
  OTHER_RECEIVABLE_ALERT,
} from '../../utils/constants';
import {
  anonStatementOtherReceivablePage,
  statementOtherReceivablePage,
} from '@slt/services';
import { BizTable } from '@slt/biz-ui';
import { useOtherInfo } from '../../hooks/useOtherInfo';
import { InfoToolBarLeft } from './InfoToolBarLeft';
import { StatisticsItem } from '@/components/biz/StatisticsItem';
import { createStyles } from 'antd-style';

type OtherInfoProps = {
  type: StatementType;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
};

const { Title } = Typography;

export const OtherInfo = (props: OtherInfoProps) => {
  const { type } = props;

  const {
    billId,
    infoType,
    tableRef,
    searchColumns,
    columns,
    summaryData,
    headerStatistics,
    billTypeOptions,
    queryParams,
    beforeSearchData,
    beforeListData,
  } = useOtherInfo(props);
  const { styles } = useStyles();

  return (
    <Flex className={styles.other_info} vertical>
      <Title level={4}>
        {type === StatementTypeEnum.客户 ? '其他应收' : '其他应付'}
      </Title>
      <Alert
        showIcon
        message={
          type === StatementTypeEnum.客户
            ? OTHER_RECEIVABLE_ALERT
            : OTHER_PAYABLE_ALERT
        }
        type="info"
      />
      <Flex className="header_statistics">
        {headerStatistics.map((item, index) => (
          <StatisticsItem
            {...item}
            className="statistics_item pt-xs"
            key={index}
          />
        ))}
      </Flex>
      <Flex className="h-0 flex-1">
        <BizTable
          requestConfig={
            billId
              ? {
                  api:
                    infoType === StatementInfoTypeEnum.分享
                      ? anonStatementOtherReceivablePage
                      : statementOtherReceivablePage,
                  extraParams: {
                    statementId: billId,
                  },
                  beforeData: {
                    beforeSearchData,
                    beforeListData,
                  },
                }
              : false
          }
          search={{
            searchColumns,
            proportion: 4,
          }}
          table={{
            id: '1749634644267',
            columns,
            tableRef,
            rowKey: 'id',
          }}
          summaryData={summaryData}
          toolbar={{
            left: (
              <InfoToolBarLeft
                activeKey="other"
                queryParams={queryParams}
                infoType={infoType}
                tableRef={tableRef}
                showDetailRemark={false}
                type={type}
                billTypes={billTypeOptions}
              />
            ),
          }}
        />
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  other_info: css`
    width: 100%;
    height: 100%;
    position: absolute;
    padding: ${token.paddingXS}px ${token.paddingSM}px 0 ${token.paddingSM}px;

    .header_statistics {
      flex-wrap: wrap;
      .statistics_item {
        min-width: 200px;
        margin-right: ${token.marginXL}px;
        &:last-child {
          margin-right: 0;
        }
      }
    }
  `,
}));
