import { Flex } from '@slt/base-ui';
import type { ReceiptDetailProps } from '@/pages/inWarehouseManagement/types';
import { QuickSearch, ReceiptGoodsTable } from '@/components/biz';
import { debounce } from 'lodash-es';
import { useCallback, useMemo } from 'react';

const tableId = 'inWarehouseGoodsList';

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

  const debouncedQuery = useMemo(
    () => debounce(handleQuery, 500),
    [handleQuery],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      e.persist();
      onInputChange(e);
    },
    [onInputChange],
  );

  return (
    <Flex className="h-full w-full" vertical>
      <QuickSearch
        inputVal={inputVal}
        placeholder="请输入商品名称/编码，回车键查询"
        onInputChange={handleInputChange}
        handleQuery={debouncedQuery}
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
