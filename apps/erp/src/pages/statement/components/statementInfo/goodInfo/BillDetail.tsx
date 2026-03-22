import { useGoodBillDetail } from '@/pages/statement/hooks/useGoodBillDetail';
import {
  StatementInfoTypeEnum,
  type GoodTabCommonProps,
} from '@/pages/statement/types';
import { Flex } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import {
  anonStatementGoodsReceivablePage,
  statementGoodsReceivablePage,
} from '@slt/services';
import { InfoToolBarLeft } from '../InfoToolBarLeft';

export const BillDetail = (props: GoodTabCommonProps) => {
  const {
    billId,
    type,
    infoType,
    tableRef,
    searchColumns,
    columns,
    summaryData,
    billTypeOptions,
    queryParams,
    getHeaderStatistics,
    beforeSearchData,
    beforeListData,
  } = useGoodBillDetail(props);
  return (
    <Flex className="absolute h-full w-full">
      <BizTable
        requestConfig={
          billId
            ? {
                api:
                  infoType === StatementInfoTypeEnum.分享
                    ? anonStatementGoodsReceivablePage
                    : statementGoodsReceivablePage,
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
          id: '1749454195850',
          virtual: true,
          columns,
          tableRef,
          rowKey: 'id',
        }}
        toolbar={{
          left: (
            <InfoToolBarLeft
              activeKey="billDetail"
              queryParams={queryParams}
              infoType={infoType}
              tableRef={tableRef}
              showDetailRemark={false}
              type={type}
              billTypes={billTypeOptions}
              getHeaderStatistics={getHeaderStatistics}
            />
          ),
        }}
        summaryData={summaryData}
      />
    </Flex>
  );
};
