import {
  BizTable,
  TableDeleteConfirm,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useCloudWarehouseConsoleContext } from '../../context/store';
import {
  cloudWarehouseMappingGoodsDelete,
  cloudWarehouseMappingGoodsListApi,
} from '@slt/services';
import {
  Button,
  Flex,
  TableOperationGroup,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useRef } from 'react';
import { useMutation } from '@slt/net-query';
import { AddGoodsMapping } from './AddGoodsMapping';
import { GoodsPushCloudWarehouse } from './GoodsPushCloudWarehouse';
export const GoodsMapping = () => {
  const { activeWarehouse } = useCloudWarehouseConsoleContext();

  const { mutate: deleteMutate } = useMutation(
    cloudWarehouseMappingGoodsDelete,
  );

  const tableRef = useRef<BizTableRef<any>>(null);

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'input',
      formItemProps: {
        label: '书链通商品名称',
        name: 'goodsName',
        labelCol: {
          flex: '100px',
        },
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '书链通规格编码',
        name: 'skuNoList',
        labelCol: {
          flex: '100px',
        },
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '云仓规格编码',
        name: 'cloudWarehouseSkuNoList',
      },
    },
  ];

  const columns: TableColumnType<any>[] = [
    {
      key: 'ownerNo',
      title: '货主编码',
      width: 200,
    },
    {
      key: 'goodsName',
      title: '书链通商品名称',
      width: 200,
    },
    {
      key: 'skuNo',
      title: '书链通规格编码',
      width: 200,
    },
    {
      key: 'cloudWarehouseSkuNo',
      title: '云仓规格编码',
      width: 200,
    },
    {
      key: 'gmtCreate',
      title: '创建时间',
      width: 'time',
    },
    {
      key: 'gmtModified',
      title: '修改时间',
      width: 'time',
    },
    {
      key: 'action',
      title: '操作',
      width: 'action',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddGoodsMapping
                    id={record.id}
                    trigger={<Typography.Link>编辑</Typography.Link>}
                    reload={() => {
                      tableRef.current?.reload();
                    }}
                  />
                ),
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <TableDeleteConfirm
                    batchResult={false}
                    onConfirm={() => {
                      return deleteMutate({ id: record.id });
                    }}
                    reload={() => {
                      tableRef.current?.reload();
                    }}
                  />
                ),
                key: '删除',
                show: !record.preset,
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <BizTable
      className="px-sm"
      toolbar={{
        left: (
          <Flex gap={8}>
            <GoodsPushCloudWarehouse
              trigger={
                <Button type="primary" authId="843">
                  商品推送云仓
                </Button>
              }
            />
            <AddGoodsMapping
              trigger={
                <Button color="primary" variant="outlined" authId="840">
                  新增商品映射
                </Button>
              }
              reload={() => {
                tableRef.current?.reload();
              }}
            />
          </Flex>
        ),
      }}
      search={{ searchColumns, proportion: 4 }}
      requestConfig={{
        api: () => ({
          url: cloudWarehouseMappingGoodsListApi,
        }),
        extraParams: {
          cloudWarehouseId: activeWarehouse?.id,
        },
      }}
      table={{
        id: '1733727359280',
        rowKey: 'id',
        columns,
        tableRef,
      }}
    />
  );
};
