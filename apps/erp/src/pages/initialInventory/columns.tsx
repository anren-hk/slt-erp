import type { TableColumnType } from '@slt/base-ui';
import { TableOperationGroup, Typography } from '@slt/base-ui';
import { enumTransformArray, type CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type QueryFormListItem } from '@slt/biz-ui';
import {
  basicWarehouseSelectInput,
  type InventoryOpeningVO,
} from '@slt/services';
import { InventoryDetailModal } from './detail/InventoryDetailModal';
import styles from './styles.module.less';
import { DisplayDimension } from './types';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';

export const getTableColumns = (p: {
  dimension: DisplayDimension;
  reload: () => void;
}): Array<TableColumnType<InventoryOpeningVO>> => {
  const { dimension, reload } = p;

  const skuItems: Array<TableColumnType<CommonRecord>> = [
    { title: '规格编码', key: 'goodsSkuNo', width: 'middleTime' },
    { title: '规格名称', key: 'goodsSkuName', width: 'middleTime' },
  ];

  return [
    { title: '商品编码', key: 'goodsSpuNo', width: 'middleTime' },
    { title: '商品名称', key: 'goodsSpuName', width: 'middleTime' },
    ...(dimension === DisplayDimension['规格库存(SKU)'] ? skuItems : []),
    { title: '仓库编码', key: 'warehouseNo', width: 'middleTime' },
    { title: '仓库名称', key: 'warehouseName', width: 'middleTime' },
    { title: '期初库存数量', key: 'number', width: 'remark' },
    { title: '期初库存成本', key: 'cost', width: 'remark' },
    { title: '期初库存金额', key: 'amount', width: 'remark' },
    {
      title: '商品状态',
      key: 'enable',
      width: 'common',
      render: (enable): string => (enable ? '启用' : '停用'),
    },
    {
      title: '操作',
      key: 'opts',
      width: 'middleTime',
      fixed: 'right',
      render: (_, record) => {
        const isGoodsInventory =
          dimension === DisplayDimension['商品库存(SPU)'];
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <InventoryDetailModal
                    record={record}
                    initialEditing
                    trigger={(onClick) => {
                      return (
                        <Typography.Link onClick={onClick}>
                          修改期初
                        </Typography.Link>
                      );
                    }}
                    reload={reload}
                  />
                ),
                key: '修改期初',
                show: true,
                authId: '958',
              },
              {
                label: (
                  <InventoryDetailModal
                    record={record}
                    initialEditing={false}
                    trigger={(onClick) => {
                      return (
                        <Typography.Link onClick={onClick}>
                          期初明细
                        </Typography.Link>
                      );
                    }}
                    reload={reload}
                  />
                ),
                key: '期初明细',
                show: isGoodsInventory,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.initialInventory.name}
                    searchSource={SystemLogType.ERP}
                    tableId="17363045694"
                    extraParams={{
                      needGlobalCostPermission: true,
                    }}
                    id={record.id}
                  />
                ),
                key: 'log',
                show: !isGoodsInventory,
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (p: {
  dimension: DisplayDimension;
  updateDimension: (val: DisplayDimension) => void;
}): Array<QueryFormListItem> => {
  const { dimension, updateDimension } = p;

  const skuItems: Array<QueryFormListItem> = [
    {
      type: 'batchInput',
      formItemProps: { name: 'goodsSkuNoList', label: '规格编码' },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'input',
      formItemProps: { name: 'goodsSkuName', label: '规格名称' },
    },
  ];

  return [
    {
      type: 'segmented',
      fieldProps: {
        options: enumTransformArray(DisplayDimension),
        block: true,
        value: dimension,
        onChange: updateDimension,
      },
      colProps: {
        className: styles.segmentedControl,
      },
    },
    {
      type: 'batchInput',
      formItemProps: { name: 'goodsSpuNoList', label: '商品编码' },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'input',
      formItemProps: { name: 'goodsSpuName', label: '商品名称' },
    },
    ...(dimension === DisplayDimension['规格库存(SKU)'] ? skuItems : []),
    {
      type: 'warehouseSelect',
      formItemProps: { name: 'warehouseId', label: '仓库' },
      fieldProps: {
        placeholder: '请选择',
        searchKey: 'searchKey',
        request: basicWarehouseSelectInput,
      },
    },
    {
      type: 'select',
      formItemProps: { name: 'enable', label: '商品状态' },
      fieldProps: {
        options: [
          { label: '启用', value: true },
          { label: '停用', value: false },
        ],
      },
    },
    {
      type: 'select',
      formItemProps: { name: 'hasInventory', label: '有无库存' },
      fieldProps: {
        options: [
          { label: '有库存', value: true },
          { label: '无库存', value: false },
        ],
      },
    },
  ];
};
