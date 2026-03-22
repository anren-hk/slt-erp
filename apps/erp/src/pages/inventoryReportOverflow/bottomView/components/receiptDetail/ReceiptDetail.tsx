import { Flex, Table } from '@slt/base-ui';
import { getColumns, summaryData } from './columns';
import type { ReceiptDetailProps } from '@/pages/inWarehouseManagement/types';
import { useReceiptDetail } from './useReceiptDetail';
import { QuickSearch } from '@/components/biz';

/**单据明细 */
export const ReceiptDetail = (props: ReceiptDetailProps) => {
  const {
    isLoading,
    inputVal,
    filteredDataSource,
    expandColumn,
    tableRowClassName,
    onInputChange,
    handleQuery,
    handleReset,
  } = useReceiptDetail(props);
  const columns = getColumns({ expandColumn });

  return (
    <Flex className="h-full w-full" vertical>
      <QuickSearch
        inputVal={inputVal}
        placeholder="请输入商品名称/编码，回车键查询"
        onInputChange={onInputChange}
        handleQuery={handleQuery}
        handleReset={handleReset}
      />
      <Flex className="flex-1 overflow-hidden">
        <Table
          rowKey="id"
          id="inWarehouseGoodsList"
          loading={isLoading}
          columns={columns}
          summary={{
            summaryData: summaryData,
          }}
          dataSource={filteredDataSource}
          pagination={false}
          rowClassName={tableRowClassName}
          scroll={{ y: 'auto' }}
        />
      </Flex>
    </Flex>
  );
};
