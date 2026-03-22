import { Flex } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import { BizTable } from '@slt/biz-ui';
import { bossBookErpPageListUrl } from '@slt/services';
import { useOfficialBookInfoColumns } from './useOfficialBookInfoColumns';
import { useTabRefresh } from '@/hooks/useTabRefresh';

export const OfficialBookInfo = () => {
  const { tableRef, columns, searchColumns, expandedRowKeys, reloadTable } =
    useOfficialBookInfoColumns();

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  return (
    <Flex className="h-full w-full overflow-hidden">
      <BizTable
        search={{
          searchColumns: searchColumns as QueryFormListItem[],
        }}
        requestConfig={{
          api: {
            url: bossBookErpPageListUrl,
          },
          extraParams: {
            owner: 1,
          },
        }}
        table={{
          tableRef,
          id: 'officialBookInfo',
          columns,
          rowKey: 'id',
          expandable: {
            childrenColumnName: 'booksVolumeList',
            expandedRowKeys,
            showExpandColumn: false,
          },
          rowSelection: {
            type: 'checkbox',
          },
        }}
      />
    </Flex>
  );
};
