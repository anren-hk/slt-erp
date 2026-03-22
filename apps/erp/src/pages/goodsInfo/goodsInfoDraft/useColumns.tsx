import {
  GoodsImage,
  Space,
  Typography,
  useAuthProps,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { OperationConfirm } from '@slt/biz-ui';
import { net } from '@slt/net';
import { goodsBatchDeleteSpu } from '@slt/services';
import type { Key } from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';

export const useColumns = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { openTab } = useOpenTab();
  const { hasAuth: hasViewAuth } = useAuthProps({
    authId: '1001',
  });

  const onDelete = useCallback(
    async (ids: Key[]) => {
      const response = await net.fetch(
        goodsBatchDeleteSpu({ ids: ids.join(','), draft: 1 }),
      );
      if (response.success) {
        tableRef.current?.reload();
      }
      return response;
    },
    [tableRef],
  );
  const toDraftDetailView = useCallback(
    (goodsId: string) => {
      openTab(routerMap.goodsInfoView.route, {
        search: { goodsId },
      });
    },
    [openTab],
  );

  const toDraftDetailEdit = useCallback(
    (goodsId: string) => {
      openTab(routerMap.goodsInfoEdit.route, {
        search: { goodsId, isDraftProductInformation: true },
      });
    },
    [openTab],
  );

  const columns = useMemo(() => {
    return [
      {
        title: '主图',
        key: 'mainPicUrlList',
        render: (_, record: { mainPicUrlList: { url: string }[] }) => {
          const url = record.mainPicUrlList?.[0]?.url;
          if (url) {
            return <GoodsImage size="small" key={url} src={url} />;
          }
        },
      },
      {
        title: '商品编码',
        key: 'goodsNo',
        render: (_, record) => {
          const { goodsNo = '', id } = record;
          const checkable = hasViewAuth && !!id;
          return (
            <Typography.Text
              className={checkable ? 'cursor-pointer text-primary' : ''}
              onClick={checkable ? () => toDraftDetailView(id) : undefined}
            >
              {goodsNo}
            </Typography.Text>
          );
        },
      },
      {
        title: '商品名称',
        key: 'goodsName',
      },
      {
        title: '商品类型',
        key: 'goodsTypeName',
      },
      {
        title: '关联标品ISBN',
        key: 'isbn',
      },
      {
        title: '图书名称',
        key: 'bookName',
      },
      {
        title: '操作',
        key: 'action',
        width: 120,
        render: (_, record: { id: string }) => {
          return (
            <Space>
              <Typography.Link
                authId="64"
                onClick={() => toDraftDetailEdit(record.id)}
              >
                编辑
              </Typography.Link>
              <OperationConfirm
                batchResult={false}
                successMsg="删除成功"
                modalProps={{
                  title: '提示',
                  content: '是否确认删除所选数据',
                  type: 'info',
                }}
                onConfirm={() => onDelete([record.id])}
              >
                {(onClick) => {
                  return (
                    <Typography.Link authId="65" onClick={onClick}>
                      删除
                    </Typography.Link>
                  );
                }}
              </OperationConfirm>
            </Space>
          );
        },
      },
    ] as TableColumnType<CommonRecord>[];
  }, [onDelete, toDraftDetailEdit, toDraftDetailView]);

  const searchColumns = useMemo(() => {
    return [
      {
        formItemProps: {
          label: '商品编码',
          name: 'goodsNo',
        },
        key: 'goodsNo',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商品编码',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '商品名称',
          name: 'goodsName',
        },
        key: 'goodsName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品名称',
          allowClear: true,
        },
      },
    ];
  }, []);

  return { columns, searchColumns, tableRef, onDelete };
};
