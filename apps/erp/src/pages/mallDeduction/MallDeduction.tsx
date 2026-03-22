import { Flex } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { useColumns } from './hooks/useColumns';
import { useRef } from 'react';
import { basicMallDeductionQuery } from '@slt/services';
import LeftToolbar from './components/LeftToolbar';

function MallDeduction() {
  const tableRef = useRef(null);

  const { searchColumns, tableColumns } = useColumns();

  return (
    <Flex className="h-full w-full" vertical>
      <BizTable
        search={{ searchColumns }}
        requestConfig={{
          api: {
            url: basicMallDeductionQuery().url,
          },
        }}
        toolbar={{ left: <LeftToolbar tableRef={tableRef} /> }}
        table={{
          tableRef,
          id: `mallDeduction`,
          columns: tableColumns,
          rowKey: 'id',
          rowSelection: {
            type: 'checkbox',
          },
          wrapperClassName: 'px-sm',
        }}
      />
    </Flex>
  );
}

export default MallDeduction;
