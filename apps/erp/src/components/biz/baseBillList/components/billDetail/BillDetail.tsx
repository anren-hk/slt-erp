import { Flex, Table } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  receiveAndPaymentBillQueryDetail,
  type FinanceBillDetailDTO,
} from '@slt/services';
import type { BillTypeEnum } from '@slt/utils';
import { useColumns } from './useColumns';

type Props = {
  type: BillTypeEnum;
  billId?: string;
  dataSource?: FinanceBillDetailDTO[];
};

export const BillDetail = (props: Props) => {
  const { type, billId, dataSource: dataSourceFromProps } = props;

  const { columns } = useColumns(type);

  const { data: dataSourceFromApi, isLoading } = useQuery(
    receiveAndPaymentBillQueryDetail({ id: billId ?? '' }),
    {
      queryOptions: {
        enabled: !!billId,
      },
    },
  );

  return (
    <Flex className="h-full overflow-hidden">
      <Table
        id="1733994126859"
        rowKey="id"
        columns={columns}
        dataSource={dataSourceFromProps ?? dataSourceFromApi ?? []}
        loading={isLoading}
        pagination={false}
        scroll={{ y: 'auto', x: true }}
        summary={{
          summaryData: [
            {
              key: 'amount',
              needDecimals: 2,
            },
          ],
        }}
      />
    </Flex>
  );
};
