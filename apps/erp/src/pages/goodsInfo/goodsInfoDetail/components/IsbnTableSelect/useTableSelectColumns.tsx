import { useMemo } from 'react';
import type { FixedType } from '@slt/base-ui';
import { Typography } from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export type IsbnTableColumnsType = {
  isbn: string;
  bookName: string;
  publisherName: string;
  id: string;
};

export const useTableSelectColumns = () => {
  const { openTab } = useOpenTab();

  const columns = useMemo(() => {
    return [
      {
        title: 'ISBN编号',
        key: 'isbn',
        ellipsis: true,
        width: 100,
      },
      {
        title: '图书名称',
        key: 'bookName',
        ellipsis: true,
        width: 180,
      },
      {
        title: '出版社',
        key: 'publisherName',
        ellipsis: true,
        width: 180,
        render: (value: string) => {
          return <div style={{ maxWidth: 280 }}>{value}</div>;
        },
      },
      {
        title: '操作',
        key: 'action',
        fixed: 'right' as FixedType,
        width: 120,
        className: 'overflow-hidden',
        render: (_text: unknown, record: { id: string }) => {
          return (
            <Typography.Link
              onClick={(e) => {
                e.stopPropagation();
                openTab(routerMap.bookInfoView.route, {
                  search: {
                    id: record.id,
                  },
                });
              }}
              authId="700"
            >
              查看资料详情
            </Typography.Link>
          );
        },
      },
    ];
  }, [openTab]);

  return { columns };
};
