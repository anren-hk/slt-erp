import { Flex } from '@slt/base-ui';
import type { ReceiptDetailProps } from '@/pages/procurementReturnMgmt/types';
import { QuickSearch, ReceiptGoodsTable } from '@/components/biz';

const tableId = 'procurementReturnGoodsList';

/**单据明细 */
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
    <Flex className="h-full w-full" vertical>
      <QuickSearch
        inputVal={inputVal}
        placeholder="请输入商品名称/编码，回车键查询"
        onInputChange={onInputChange}
        handleQuery={handleQuery}
        handleReset={handleReset}
      />
      <ReceiptGoodsTable
        rowKey="id"
        id={tableId}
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
