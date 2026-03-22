import { useGoodCollect } from '@/pages/statement/hooks/useGoodCollect';
import {
  StatementInfoTypeEnum,
  type GoodTabCommonProps,
} from '@/pages/statement/types';
import { Flex } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import {
  anonStatementGoodsReceivableCollectPage,
  statementGoodsReceivableCollectPage,
} from '@slt/services';
import { InfoToolBarLeft } from '../InfoToolBarLeft';

export const GoodCollect = (props: GoodTabCommonProps) => {
  const {
    billId,
    type,
    tableRef,
    infoType,
    searchColumns,
    columns,
    summaryData,
    billTypeOptions,
    getHeaderStatistics,
    beforeListData,
  } = useGoodCollect(props);
  return (
    <Flex className="h-full w-full">
      <BizTable
        requestConfig={
          billId
            ? {
                api:
                  infoType === StatementInfoTypeEnum.分享
                    ? anonStatementGoodsReceivableCollectPage
                    : statementGoodsReceivableCollectPage,
                extraParams: {
                  statementId: billId,
                },
                beforeData: {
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
          id: '1749201125870',
          virtual: true,
          columns,
          tableRef,
          rowKey: 'id',
          rowSelection: false,
        }}
        toolbar={{
          left: (
            <InfoToolBarLeft
              infoType={infoType}
              tableRef={tableRef}
              showBatch={false}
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
