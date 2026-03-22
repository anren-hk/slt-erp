import { QuickSearch } from '@/components/biz';
import { Flex, Table } from '@slt/base-ui';

import { useReceiptDetail } from './useReceiptDetail';
import { getColumns } from './columns';
import type { ReceiptDetailProps } from './type';
/**单据明细 */
export const ReceiptDetail = (props: ReceiptDetailProps) => {
  const {
    isLoading,
    inputVal,
    filteredDataSource,
    tableRowClassName,
    onInputChange,
    handleQuery,
    handleReset,
  } = useReceiptDetail(props);
  const columns = getColumns();

  return (
    <Flex className="h-full w-full px-xs" vertical>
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
          dataSource={filteredDataSource}
          pagination={false}
          rowClassName={tableRowClassName}
          scroll={{ y: 'auto' }}
        />
      </Flex>
    </Flex>
  );
};
