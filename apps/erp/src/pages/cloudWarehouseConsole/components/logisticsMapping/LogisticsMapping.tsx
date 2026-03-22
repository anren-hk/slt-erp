import {
  BizTable,
  TableDeleteConfirm,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useCloudWarehouseConsoleContext } from '../../context/store';
import {
  cloudWarehouseMappingLogisticsDelete,
  cloudWarehouseMappingLogisticsListApi,
} from '@slt/services';
import {
  Button,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { AddLogisticsMapping } from './AddLogisticsMapping';
import { useRef } from 'react';
import { useMutation } from '@slt/net-query';

export const LogisticsMapping = () => {
  const { activeWarehouse } = useCloudWarehouseConsoleContext();

  const { mutate: deleteMutate } = useMutation(
    cloudWarehouseMappingLogisticsDelete,
  );

  const tableRef = useRef<BizTableRef<any>>(null);

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'input',
      formItemProps: {
        label: '书链通物流名称',
        name: 'userLogisticsName',
        labelCol: {
          flex: '100px',
        },
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '书链通物流编码',
        name: 'userLogisticsNo',
        labelCol: {
          flex: '100px',
        },
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '云仓物流编码',
        name: 'cloudWarehouseLogisticsNo',
      },
    },
  ];

  const columns: TableColumnType<any>[] = [
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 200,
    },
    {
      key: 'userLogisticsName',
      title: '书链通物流名称',
      width: 200,
    },
    {
      key: 'userLogisticsNo',
      title: '书链通物流编码',
      width: 200,
    },
    {
      key: 'cloudWarehouseLogisticsNo',
      title: '云仓物流编码',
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
                  <AddLogisticsMapping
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
      className="w-full px-sm"
      toolbar={{
        left: (
          <AddLogisticsMapping
            trigger={
              <Button type="primary" authId="839">
                新增物流映射
              </Button>
            }
            reload={() => {
              tableRef.current?.reload();
            }}
          />
        ),
      }}
      search={{ searchColumns, proportion: 4 }}
      requestConfig={{
        api: () => ({
          url: cloudWarehouseMappingLogisticsListApi,
        }),
        extraParams: {
          cloudWarehouseId: activeWarehouse?.id,
        },
      }}
      table={{
        id: '1733727359320',
        rowKey: 'id',
        columns,
        tableRef,
      }}
    />
  );
};
