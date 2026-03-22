import { Modal, TableOperationGroup, Tag, TypographyV2 } from '@slt/base-ui';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';

import { authIdsMap } from '@/constants/authIds';

import type { TableColumnType } from '@slt/base-ui';
import {
  BillTypeEnum,
  DockingCloudWHBillStatusType,
  enumToOptions,
  TagColor,
} from '@slt/utils';

import {
  billTransferBillCheckDeleteOrUpdate,
  billTransferBillDelete,
  distributorMerchantSelectInputMore,
  iacUserSelectInputMore,
  type TransferBillList,
} from '@slt/services';

import type { RefObject } from 'react';
import dayjs from 'dayjs';
import {
  CheckBeforeEdit,
  DeleteReceipt,
  GoodsSkuDistributionType,
} from '@/components/biz';
import { CheckType } from '../types';

export const getColumns = (props: {
  tableRef: RefObject<BizTableRef<TransferBillList>>;
  cancelTransferBillCancel: (id: string) => Promise<void>;
  linkToOtherOutWarehouseDetail: (id: string) => void;
}): TableColumnType<TransferBillList>[] => {
  const { linkToOtherOutWarehouseDetail, cancelTransferBillCancel, tableRef } =
    props;
  return [
    {
      width: 'billNo',
      title: '单据编号',
      key: 'billNo',
      render: (value, record) => {
        const { id } = record;
        return (
          <TypographyV2.Link
            onClick={() => linkToOtherOutWarehouseDetail(id)}
            authId={{
              authId: authIdsMap.otherOutWarehouse.detail,
              authType: 'text',
            }}
          >
            {value}
          </TypographyV2.Link>
        );
      },
    },
    {
      width: 'time',
      title: '单据日期',
      key: 'billDateTime',
    },
    {
      title: '仓库',
      key: 'outWarehouseName',
    },
    {
      title: '状态',
      key: 'billStatusText',
      render: (value: string, record) => {
        const { billStatus } = record;
        return <Tag color={TagColor[billStatus]}>{value}</Tag>;
      },
    },
    {
      title: '外部单号',
      key: 'outExtOriginalId',
    },
    {
      title: '客户',
      key: 'customerName',
    },
    {
      title: '业务员',
      key: 'salesManName',
    },
    {
      title: '部门',
      key: 'departmentName',
    },
    {
      width: 'remark',
      title: '单据备注',
      key: 'remark',
    },
    {
      width: 'time',
      title: '创建时间',
      key: 'gmtCreate',
    },
    {
      width: 'time',
      title: '最后更新时间',
      key: 'gmtModified',
    },

    {
      fixed: 'right',
      width: 'action',
      title: '操作',
      key: 'operate',
      needExport: false,
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <CheckBeforeEdit
                    receiptType={BillTypeEnum.其他出库单}
                    beforeCheckRequestParams={{
                      id: record.id,
                      checkType: CheckType.编辑,
                    }}
                    id={record.id}
                    beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
                  />
                ),
                authId: authIdsMap.otherOutWarehouse.edit,
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <DeleteReceipt
                    receiptType={BillTypeEnum.其他出库单}
                    id={record.id}
                    tableRef={tableRef}
                    beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
                    deleteRequest={billTransferBillDelete}
                  />
                ),
                authId: authIdsMap.otherOutWarehouse.delete,
                key: 'del',
                show: !(
                  record.billStatus ===
                  DockingCloudWHBillStatusType['待云仓处理']
                ),
              },
              {
                label: (
                  <TypographyV2.Link
                    onClick={() => {
                      Modal.confirm({
                        title: '提示',
                        content:
                          '确定从云仓撤回单据？撤回后，单据不能再进行操作',
                        onOk: () => {
                          void cancelTransferBillCancel(record.id);
                        },
                      });
                    }}
                  >
                    撤回
                  </TypographyV2.Link>
                ),
                authId: authIdsMap.otherOutWarehouse.withdraw,
                key: 'cancel',
                show:
                  record.billStatus ===
                  DockingCloudWHBillStatusType['待云仓处理'],
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'input',
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
      },
    },
    {
      type: 'rangePicker',
      fieldProps: {
        needMinDate: true,
        fieldNames: {
          start: 'billDateTimeStart',
          end: 'billDateTimeEnd',
        },
        showTime: {
          defaultValue: [
            dayjs('00:00:00', 'HH:mm:ss'),
            dayjs('23:59:59', 'HH:mm:ss'),
          ],
        },
      },
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
        initialValue: [
          dayjs().startOf('day').subtract(6, 'd'),
          dayjs().endOf('day'),
        ],
      },
    },
    {
      type: 'warehouseTableSelect',
      fieldProps: {
        allowClear: true,
        maxTagCount: 'responsive',
        mode: 'multiple',
      },
      formItemProps: {
        label: '仓库',
        name: 'outWarehouseIdList',
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '单据状态',
        name: 'billStatusList',
      },
      fieldProps: {
        allowClear: true,
        maxTagCount: 'responsive',
        mode: 'multiple',
        options: enumToOptions(DockingCloudWHBillStatusType),
      },
    },
    {
      key: 'customerIdList',
      type: 'clientTableSelect',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 'responsive',
        placeholder: '请选择客户',
      },
      formItemProps: {
        label: '客户',
        name: 'customerIdList',
      },
    },
    {
      key: 'salesManId',
      type: 'staffTableSelect',
      fieldProps: {
        allowClear: true,
        placeholder: '请选择业务员',
      },
      formItemProps: {
        label: '业务员',
        name: 'salesManId',
      },
    },
    {
      key: 'skuIdList',
      type: 'goodsTableSelect',
      fieldProps: {
        showDisabled: true,
        allowClear: true,
        placeholder: '请选择包含商品',
        acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
      },
      formItemProps: {
        label: '包含商品',
        name: 'skuIdList',
      },
    },

    {
      type: 'input',
      formItemProps: {
        label: '单据备注',
        name: 'remark',
      },
    },
  ];
};
