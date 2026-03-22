import { Flex } from '@slt/base-ui';
import { useReceiptDetail } from './useReceiptDetail';
import { QuickSearch, ReceiptGoodsTable } from '@/components/biz';
import { useColumns } from './useColumns';
import type { ReceiptDetailProps } from './type';

const tableId = 'payBillListReceiptDetail';

/**单据明细 */
export const ReceiptDetail = (props: ReceiptDetailProps) => {
  const {
    isLoading,
    inputVal,
    filteredDataSource,
    receiveAmount,
    currentAmount,
    onInputChange,
    handleQuery,
    handleReset,
  } = useReceiptDetail(props);

  const { columns } = useColumns();

  return (
    <Flex className="mx-xs flex-1 overflow-hidden" vertical>
      <QuickSearch
        inputVal={inputVal}
        placeholder="请输入单据编号，回车键查询"
        onInputChange={onInputChange}
        handleQuery={handleQuery}
        handleReset={handleReset}
      />
      <ReceiptGoodsTable
        rowNoIdx={0}
        rowKey="id"
        id={tableId}
        loading={isLoading}
        columns={columns}
        dataSource={filteredDataSource}
        pagination={false}
        showIndex
        virtual
        scroll={{ y: 200 }}
        summary={{
          summaryData: {
            receiveAmount,
            currentAmount,
          },
        }}
      />
    </Flex>
  );
};
