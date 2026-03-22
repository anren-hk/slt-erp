import { useGoodReturnDetail } from '@/pages/statement/hooks/useGoodReturnDetail';
import {
  StatementInfoTypeEnum,
  type GoodTabCommonProps,
} from '@/pages/statement/types';
import { Flex } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import {
  anonStatementGoodsReceivableDetailPage,
  statementGoodsReceivableDetailPage,
} from '@slt/services';
import { InfoToolBarLeft } from '../InfoToolBarLeft';

export const GoodReturnDetail = (props: GoodTabCommonProps) => {
  const {
    billId,
    type,
    tableRef,
    searchColumns,
    infoType,
    columns,
    summaryData,
    billTypeOptions,
    queryParams,
    getHeaderStatistics,
    beforeSearchData,
    beforeListData,
  } = useGoodReturnDetail(props);
  return (
    <Flex className="absolute h-full w-full">
      <BizTable
        requestConfig={
          billId
            ? {
                api:
                  infoType === StatementInfoTypeEnum.分享
                    ? anonStatementGoodsReceivableDetailPage
                    : statementGoodsReceivableDetailPage,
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
          id: '1749439124564',
          virtual: true,
          columns,
          tableRef,
          rowKey: 'detailId',
        }}
        toolbar={{
          left: (
            <InfoToolBarLeft
              activeKey="goodDetail"
              queryParams={queryParams}
              infoType={infoType}
              tableRef={tableRef}
              type={type}
              billTypes={billTypeOptions}
              needDelete={false}
              getHeaderStatistics={getHeaderStatistics}
            />
          ),
        }}
        summaryData={summaryData}
      />
    </Flex>
  );
};
