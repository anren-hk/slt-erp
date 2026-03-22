import { Flex, Table } from '@slt/base-ui';
import { getColumns } from './columns';
import type { RelevanceBillProps } from '@/pages/outWarehouseManagement/types';
import { useRelevanceBillDetail } from './useRelevanceBillDetail';

export const RelevanceBill = (props: RelevanceBillProps) => {
  const { isLoading, filteredDataSource, expandColumn, tableRowClassName } =
    useRelevanceBillDetail(props);

  const columns = getColumns({ expandColumn });

  return (
    <Flex vertical className="h-full">
      <Table
        rowKey="id"
        id="outWarehouseGoodsList"
        loading={isLoading}
        columns={columns}
        dataSource={filteredDataSource}
        pagination={false}
        rowClassName={tableRowClassName}
        scroll={{ y: 'auto' }}
      />
    </Flex>
  );
};
