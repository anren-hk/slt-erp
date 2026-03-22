import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { Button, Flex, Space } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBooksDeleteByIdList,
  BasicBooksDeleteSourceType,
  bossBooksBackendPageListUrl,
} from '@slt/services';
import { useEffect, useMemo, useState } from 'react';
import { BatchAuditBookInfoModal } from './components/BatchAuditBookInfoModal';
import { useBookInfoAuditColumns } from './useBookInfoAuditColumns';

type Props = {
  type: 'pendingAudit' | 'auditPassed' | 'auditFailed' | 'all';
  activeKey: string;
};

export const BookInfoAuditTable = (props: Props) => {
  const { type, activeKey } = props;

  const { openTab } = useOpenTab();

  const { tableRef, columns, searchColumns, expandedRowKeys, reloadTable } =
    useBookInfoAuditColumns({ type });

  const { mutate: mutateBookInfoBatchDelete } = useMutation(
    basicBooksDeleteByIdList,
  );

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const [isFirstRender, setIsFirstRender] = useState(true);

  useEffect(() => {
    if (activeKey === type && !isFirstRender) {
      reloadTable();
    } else {
      setIsFirstRender(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, type, reloadTable]);

  const extraParams = useMemo(() => {
    switch (type) {
      case 'pendingAudit': {
        return {
          status: 0,
          backendReview: 1,
        };
      }
      case 'auditPassed': {
        return {
          status: 1,
        };
      }
      case 'auditFailed': {
        return {
          status: 2,
        };
      }
      default: {
        return undefined;
      }
    }
  }, [type]);

  const leftToolbar = useMemo(() => {
    if (type === 'pendingAudit') {
      return (
        <Space>
          <BatchAuditBookInfoModal tableRef={tableRef} reload={reloadTable} />
        </Space>
      );
    }
    return (
      <Space>
        <Button
          type="primary"
          authId="186"
          onClick={() => {
            openTab(routerMap.bookInfoAdd.route);
          }}
        >
          新增
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          deleteProps={{
            batchResult: false,
            successMsg: '删除成功，并过滤已被引用的资料',
            onConfirm: (ids) => {
              return mutateBookInfoBatchDelete({
                ids: ids.join(','),
                source: BasicBooksDeleteSourceType.运用后台系,
              });
            },
            authId: '188',
          }}
          reload={reloadTable}
        />
      </Space>
    );
  }, [mutateBookInfoBatchDelete, openTab, reloadTable, type, tableRef]);

  return (
    <Flex className="h-full w-full">
      <BizTable
        search={{
          searchColumns: searchColumns as QueryFormListItem[],
          rootClassName: 'px-[12px]',
        }}
        requestConfig={{
          api: {
            url: bossBooksBackendPageListUrl,
          },
          extraParams,
        }}
        toolbar={{
          left: leftToolbar,
        }}
        table={{
          tableRef,
          id: type + 'BookInfo',
          columns,
          rowKey: 'id',
          // 待审核 不做列表展开
          expandable:
            type !== 'pendingAudit'
              ? {
                  childrenColumnName: 'booksVolumeList',
                  expandedRowKeys,
                  showExpandColumn: false,
                }
              : undefined,
          wrapperClassName: 'h-full px-[12px]',
          rowSelection: {
            type: 'checkbox',
            fixed: 'right',
          },
        }}
      />
    </Flex>
  );
};
