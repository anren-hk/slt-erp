import { useMemo, useRef } from 'react';
import {
  BizTable,
  ExportBusinessType,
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
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { AddErpGoodsMapping } from './AddErpGoodsMapping';

import { DistributionTypeEnum } from '@slt/utils';
/**我是云仓-ERP商品映射 */
export const ErpGoodsMapping = () => {
  const { activeWarehouse } = useCloudWarehouseConsoleContext();

  const { mutate: deleteMutate } = useMutation(
    cloudWarehouseMappingGoodsDelete,
  );

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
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
          label: 'ERP规格编码',
          name: 'cloudWarehouseSkuNoList',
        },
      },
    ],
    [],
  );

  const columns: TableColumnType<CommonRecord>[] = useMemo(
    () => [
      {
        key: 'ownerName',
        title: '货主名称',
        width: 200,
      },
      {
        key: 'ownerNo',
        title: '货主编码',
        width: 200,
      },
      {
        key: 'cloudWarehouseSkuNo',
        title: 'ERP规格编码',
        width: 200,
      },
      {
        key: 'goodsName',
        title: '书链通商品名称',
        width: 200,
      },

      {
        key: 'supplierName',
        title: '供应商',
        width: 200,
        render: (_, record) => (
          <Typography.Text
            ellipsis={{
              tooltip: record.supplierName,
            }}
          >
            {record?.supplierId ? (
              <Tag className="mr-[4px]" color="blue">
                分销
              </Tag>
            ) : null}
            {record?.supplierName || '-'}
          </Typography.Text>
        ),
      },
      {
        key: 'skuNo',
        title: '书链通规格编码',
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
                    <AddErpGoodsMapping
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
    ],
    [deleteMutate],
  );

  const toolbarLeft = useMemo(() => {
    return (
      <Flex gap={8}>
        <AddErpGoodsMapping
          trigger={
            <Button type="primary" variant="outlined" authId="840">
              新增商品映射
            </Button>
          }
          reload={() => {
            tableRef.current?.reload();
          }}
        />
      </Flex>
    );
  }, []);

  return (
    <BizTable
      className="px-sm"
      toolbar={{
        left: toolbarLeft,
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
        id: '1744945113',
        rowKey: 'id',
        columns,
        tableRef,
      }}
      exportConfig={{
        businessType: ExportBusinessType.云仓ERP商品映射导出,
        authId: '842',
      }}
    />
  );
};
