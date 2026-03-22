import { CheckBeforeEdit, DeleteReceipt } from '@/components/biz';
import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  ConfirmButton,
  TableOperationGroup,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import {
  basicSupplierMerchantSelectInputMore,
  billCheckCanEditOrDeletePurchaseBill,
  billDeletePurchaseBill,
  iacUserSelectInputMore,
  type BillPurchasePageQueryDTO,
  type DepartmentListAllDTO,
} from '@slt/services';
import {
  BillTypeEnum,
  DistributionTypeEnum,
  DockingCloudWHBillStatusType,
  enumToOptions,
} from '@slt/utils';
import dayjs from 'dayjs';
import type { RefObject } from 'react';

const billStatusListOptions = enumToOptions(DockingCloudWHBillStatusType);

// 单据状态默认选中非已取消
export const defaultBillStatusList = enumToOptions(
  DockingCloudWHBillStatusType,
  [DockingCloudWHBillStatusType.已取消],
).map((item) => item.value);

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
      type: 'cascader',
      key: 'departmentId',
      fieldProps: {
        fieldNames: { label: 'title', value: 'key' },
        options: departmentOptions,
        placeholder: '请选择部门',
      },
      formItemProps: {
        label: '部门',
        name: 'departmentId',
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
      type: 'goodsTableSelect',
      key: 'skuIdList',
      fieldProps: {
        showDisabled: true,
        labelInValue: true,
        extraQueryGoodsParams: {
          distributionType: DistributionTypeEnum.Owned,
        },
      },
      formItemProps: { label: '包含商品', name: 'skuIdList' },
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
      type: 'input',
      key: 'remark',
      formItemProps: {
        label: '备注',
        name: 'remark',
      },
    },
  ];
};

export const getTableColumns = (props: {
  tableRef: RefObject<BizTableRef<BillPurchasePageQueryDTO>>;
  linkToProcurementReturnDetail: (id: string) => void;
  cancelCloudWarehouseBill: (id: string) => Promise<NetQueryDataType<boolean>>;
}): TableColumnType<BillPurchasePageQueryDTO>[] => {
  const { tableRef, linkToProcurementReturnDetail, cancelCloudWarehouseBill } =
    props;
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
            onClick={() => linkToProcurementReturnDetail(id)}
            authId={{
              authId: '2054',
              authType: 'text',
            }}
          >
            {value}
          </Typography.Link>
        );
      },
    },
    {
      key: 'extOriginalId',
      title: '外部单号',
      width: ColumnWidth.Action,
      dataIndex: 'extOriginalId',
      sort: true,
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
      title: '单据金额',
      dataIndex: 'discountTotalAmount',
      key: 'discountTotalAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '本单应收',
      dataIndex: 'billArrears',
      key: 'billArrears',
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
      title: '单据状态',
      dataIndex: 'billStatusText',
      key: 'billStatusText',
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
      needExport: false,
      render: (_, record) => {
        const { id } = record;
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <CheckBeforeEdit
                    authId="918"
                    receiptType={BillTypeEnum.采购退货单}
                    id={id}
                    beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
                  />
                ),
                authId: '918',
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '提示',
                      content: '确定从云仓撤回单据？撤回后，单据不能再进行操作',
                      onOk: () => {
                        return cancelCloudWarehouseBill(record.id);
                      },
                    }}
                  >
                    {(onClick) => (
                      <Typography.Link onClick={onClick}>取消</Typography.Link>
                    )}
                  </ConfirmButton>
                ),
                authId: '2146',
                key: 'cancel',
                show:
                  record.billStatus ===
                  DockingCloudWHBillStatusType['待云仓处理'],
              },
              {
                label: (
                  <DeleteReceipt
                    authId="917"
                    receiptType={BillTypeEnum.采购退货单}
                    id={id}
                    tableRef={tableRef}
                    beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
                    deleteRequest={billDeletePurchaseBill}
                  />
                ),
                authId: '917',
                key: 'del',
                show: true,
              },
            ]}
          />
        );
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
    key: 'billArrears',
    needDecimals: 2,
  },
  {
    key: 'totalWeight',
  },
];
