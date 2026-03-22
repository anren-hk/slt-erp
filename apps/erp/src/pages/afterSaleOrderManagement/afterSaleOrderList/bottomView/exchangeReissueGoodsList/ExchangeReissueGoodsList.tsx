import { useMemo } from 'react';
import { Flex, ReloadOutlined, Table } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { omsOrderDetail } from '@slt/services';
import { getColumns } from './columns';
import { useOrderContext } from '../../context/PageContext';

/**换货/补发 */
export const ExchangeReissueGoodsList = () => {
  const { selectedRow } = useOrderContext();
  const { reissueSaleOrderId } = selectedRow || {};

  const {
    data,
    reload: onReload,
    isLoading,
  } = useQuery(
    omsOrderDetail({
      saleOrderId: reissueSaleOrderId as string,
    }),
    {
      queryOptions: {
        enabled: !!reissueSaleOrderId,
      },
    },
  );

  const columns = useMemo(() => getColumns(), []);

  return (
    <Flex vertical className="h-full">
      <Flex justify="end" align="center">
        <div
          onClick={() => !!reissueSaleOrderId && onReload()}
          className="mb-xs mr-xxs cursor-pointer select-none text-primary"
          title="刷新"
        >
          <ReloadOutlined className="mr-[2px]" />
        </div>
      </Flex>
      <Flex className="flex-1 overflow-hidden">
        <Table
          id="exchangeReissueGoodsList"
          rowKey="id"
          columnsSetting
          resizableHeader
          loading={isLoading}
          columns={columns}
          dataSource={data ? [data] : []}
          pagination={false}
          scroll={{ y: 'auto' }}
        />
      </Flex>
    </Flex>
  );
};
