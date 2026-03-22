import {
  CheckBeforeEdit,
  DeleteReceipt,
  GoodsSkuDistributionType,
} from '@/components/biz';

import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  ConfirmButton,
  TableOperationGroup,
  Tag,
  Typography,
} from '@slt/base-ui';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import {
  billCheckCanEditOrDeletePurchaseBill,
  billDeletePurchaseBill,
  type BillPurchasePageQueryDTO,
  type DepartmentListAllDTO,
} from '@slt/services';
import {
  BillTypeEnum,
  DockingCloudWHBillStatusType,
  enumToOptions,
} from '@slt/utils';
import dayjs from 'dayjs';
import type { RefObject } from 'react';
import { ReceiveStatus } from '../constants';
import { authIdsMap } from '@/constants/authIds';
import type { NetQueryDataType } from '@slt/net-query';
import type { useOpenTab } from '@/hooks/useOpenTab';

const billStatusListOptions = enumToOptions(DockingCloudWHBillStatusType, [
  DockingCloudWHBillStatusType.待云仓处理,
]);

// 单据状态默认选中非已取消
export const defaultBillStatusList = enumToOptions(
  DockingCloudWHBillStatusType,
  [
    DockingCloudWHBillStatusType.已取消,
    DockingCloudWHBillStatusType.待云仓处理,
  ],
).map((item) => item.value);

export const getColumns = (props: {
  tableRef: RefObject<BizTableRef<BillPurchasePageQueryDTO>>;
  linkToPurchaseOrderDetail: (id: string) => void;
  cancelPurchaseBill: (id: string) => Promise<NetQueryDataType<boolean>>;
  stopPurchaseBill: (
    id: string,
    billStatus: number,
    receivedStatus: number | undefined,
  ) => void;
  openTab: ReturnType<typeof useOpenTab>['openTab'];
}): TableColumnType<BillPurchasePageQueryDTO>[] => {
  const {
    tableRef,
    linkToPurchaseOrderDetail,
    cancelPurchaseBill,
    stopPurchaseBill,
    openTab,
  } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '单据编号',
      dataIndex: 'billNo',
      key: 'billNo',
      sort: true,
      render: (value, record) => {
        const { id } = record;
        return (
          <Typography.Link
            onClick={() => linkToPurchaseOrderDetail(id)}
            authId={{
              authId: authIdsMap.purchaseOrder.detail,
              authType: 'text',
            }}
          >
            {value}
          </Typography.Link>
        );
      },
    },
    {
      width: ColumnWidth.Time,
      title: '单据日期',
      dataIndex: 'billDateTime',
      key: 'billDateTime',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
    },
    {
      width: ColumnWidth.Remark,
      title: '供应商',
      dataIndex: 'supplierName',
      key: 'supplierName',
    },
    {
      width: ColumnWidth.Remark,
      title: '单据状态',
      dataIndex: 'billStatusText',
      key: 'billStatusText',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '收货状态', // 新增采购订单特有字段
      dataIndex: 'receivedStatusText',
      key: 'receivedStatusText',
      sort: true,
      render: (value, record) => {
        const { receivedStatus } = record;
        return value ? (
          <Tag color={getReceiveStatusTagColor(receivedStatus)}>{value}</Tag>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Time,
      title: '预计到货时间',
      dataIndex: 'expectedArrivalTime',
      key: 'expectedArrivalTime',
      sort: true,
      render: (value) => {
        return value ? dayjs(value).format('YYYY-MM-DD') : '-';
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '单据金额',
      dataIndex: 'discountTotalAmount',
      key: 'discountTotalAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '预定总数',
      dataIndex: 'totalQty',
      key: 'totalQty',
      sort: true,
    },
    {
      width: 'number',
      title: '本单重量',
      key: 'totalWeight',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '物流公司',
      dataIndex: 'logisticsCompanyName',
      key: 'logisticsCompanyName',
    },
    {
      width: ColumnWidth.Remark,
      title: '外部单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '业务员',
      dataIndex: 'salesManName',
      key: 'salesManName',
    },
    {
      width: ColumnWidth.Time,
      title: '创建时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '最后更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '单据备注',
      dataIndex: 'remark',
      key: 'remark',
      sort: true,
    },
    {
      fixed: 'right',
      width: 'action',
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { id, billStatus, receivedStatus } = record;
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <CheckBeforeEdit
                    authId={authIdsMap.purchaseOrder.edit}
                    receiptType={BillTypeEnum.采购订单}
                    id={id}
                    beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
                  />
                ),
                key: 'edit',
                show: true,
                authId: authIdsMap.purchaseOrder.edit,
              },
              {
                label: (
                  <DeleteReceipt<BillPurchasePageQueryDTO>
                    authId={authIdsMap.purchaseOrder.delete}
                    receiptType={BillTypeEnum.采购订单}
                    id={id}
                    tableRef={tableRef}
                    beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
                    deleteRequest={billDeletePurchaseBill}
                  />
                ),
                key: 'del',
                show: true,
                authId: authIdsMap.purchaseOrder.delete,
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '提示',
                      content: '确定从云仓撤回单据？撤回后，单据不能在进行操作',
                      onOk: () => {
                        cancelPurchaseBill(id);
                      },
                    }}
                  >
                    {(onClick) => (
                      <Typography.Link
                        authId={authIdsMap.purchaseOrder.cancel}
                        onClick={onClick}
                      >
                        取消
                      </Typography.Link>
                    )}
                  </ConfirmButton>
                ),
                key: 'cancel',
                show: record.receivedStatus === ReceiveStatus.待云仓处理,
                authId: authIdsMap.purchaseOrder.cancel,
              },
              {
                label: (
                  <Typography.Link
                    authId={authIdsMap.purchaseOrder.stop}
                    onClick={() => {
                      stopPurchaseBill(id, billStatus, receivedStatus);
                    }}
                  >
                    终止
                  </Typography.Link>
                ),
                key: 'stop',
                show: true,
                authId: authIdsMap.purchaseOrder.stop,
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (props: {
  departmentOptions: DepartmentListAllDTO[];
}): QueryFormListItem[] => {
  const { departmentOptions } = props;
  return [
    {
      type: 'input',
      key: 'billNo',
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
      },
    },
    {
      type: 'supplierTableSelect',
      key: 'supplierId',
      fieldProps: {
        allowClear: true,
      },
      formItemProps: {
        label: '供应商名称',
        name: 'supplierId',
      },
    },
    {
      type: 'warehouseTableSelect',
      key: 'warehouseId',
      fieldProps: {
        allowClear: true,
      },
      formItemProps: {
        label: '仓库',
        name: 'warehouseId',
      },
    },
    {
      type: 'rangePicker',
      key: 'billDateTime',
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
      type: 'select',
      key: 'billStatusList',
      formItemProps: {
        label: '单据状态',
        name: 'billStatusList',
      },
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: billStatusListOptions,
      },
    },
    {
      type: 'select',
      key: 'receivedStatusList',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: enumToOptions(ReceiveStatus),
      },
      formItemProps: {
        label: '收货状态',
        name: 'receivedStatusList',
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
      type: 'cascader',
      key: 'departmentIdList',
      fieldProps: {
        fieldNames: { label: 'title', value: 'key' },
        options: departmentOptions,
        placeholder: '请选择部门',
      },
      formItemProps: {
        label: '部门',
        name: 'departmentIdList',
      },
    },
    {
      type: 'goodsTableSelect',
      key: 'skuIdList',
      fieldProps: {
        showDisabled: true,
        labelInValue: true,
        acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
      },
      formItemProps: { label: '包含商品', name: 'skuIdList' },
    },
    {
      type: 'input',
      key: 'extOriginalId',
      formItemProps: {
        label: '外部单号',
        name: 'extOriginalId',
      },
    },
    {
      type: 'input',
      key: 'remark',
      formItemProps: {
        label: '备注',
        name: 'remark',
      },
    },
  ];
};

export const summaryData = [
  {
    key: 'discountTotalAmount',
    needDecimals: 2,
  },
  {
    key: 'totalQty',
  },
  {
    key: 'totalWeight',
  },
];

const getReceiveStatusTagColor = (text: ReceiveStatus) => {
  switch (text) {
    case ReceiveStatus['终止收货']:
    case ReceiveStatus['已取消']:
      return 'red';
    case ReceiveStatus['待收货']:
      return 'orange';
    case ReceiveStatus['全部收货']:
      return 'green';
    case ReceiveStatus['超额收货']:
      return 'purple';
    case ReceiveStatus['部分收货']:
      return 'lime';
    case ReceiveStatus['待云仓处理']:
      return 'cyan';
  }
};
