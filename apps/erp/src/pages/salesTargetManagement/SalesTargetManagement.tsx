import { Flex } from '@slt/base-ui';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { useManagement } from './hooks/useManagement';
import { stockSaleTargetListQuery } from '@slt/services';
import { ToolBarLeft } from './components/ToolBarLeft';
import { authIdsMap } from '@/constants/authIds';

function SalesTargetManagement() {
  const { tableRef, searchColumns, columns } = useManagement();

  return (
    <Flex className="h-full w-full">
      <BizTable
        requestConfig={{
          api: stockSaleTargetListQuery,
        }}
        search={{
          searchColumns,
        }}
        table={{
          id: 'salesTargetManagement1765766142698',
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
          rowSelection: {
            type: 'checkbox',
          },
        }}
        exportConfig={{
          businessType: ExportBusinessType.销售管理目标导出,
          authId: authIdsMap.salesTargetManagement.export,
        }}
        toolbar={{
          left: <ToolBarLeft tableRef={tableRef} />,
        }}
      />
    </Flex>
  );
}

export default SalesTargetManagement;
