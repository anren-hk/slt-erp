import { Flex } from '@slt/base-ui';
import type { ReceiptDetailProps } from '@/pages/outWarehouseManagement/types';
import { QuickSearch, ReceiptGoodsTable } from '@/components/biz';

export const ReceiptDetail = (props: ReceiptDetailProps) => {
  const {
    isLoading,
    inputVal,
    filteredDataSource,
    detailColumns,
    onInputChange,
    handleQuery,
    handleReset,
  } = props;

  return (
    <Flex vertical className="h-full">
      <QuickSearch
        inputVal={inputVal}
        placeholder="请输入商品名称/编码，回车键查询"
        onInputChange={onInputChange}
        handleQuery={handleQuery}
        handleReset={handleReset}
      />
      <ReceiptGoodsTable
        rowKey="id"
        id="outWarehouseManagementGoodsList"
        loading={isLoading}
        columns={detailColumns}
        dataSource={filteredDataSource}
        pagination={false}
        showIndex
        virtual
        autoScrollY
      />
    </Flex>
  );
};
