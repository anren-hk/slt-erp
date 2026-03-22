import { CheckBeforeEdit, DeleteReceipt } from '@/components/biz';

import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  TableOperationGroup,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import {
  basicSupplierMerchantSelectInput,
  basicSupplierMerchantSelectInputMore,
  billCheckCanEditOrDeletePurchaseBill,
  billDeletePurchaseBill,
  iacUserSelectInputMore,
  type BillPurchasePageQueryDTO,
  type DepartmentListAllDTO,
  type PurchaseConfigSaveParams,
} from '@slt/services';
import {
  BillCreateTypeEnum,
  BillTypeEnum,
  CommonBillStatusType,
  DistributionTypeEnum,
  enumToOptions,
  TenantQueryNamePrintingType,
  DockingCloudWHBillStatusType,
} from '@slt/utils';
import dayjs from 'dayjs';
import type { RefObject } from 'react';

import { authIdsMap } from '@/constants/authIds';
import { AddGoodsSkuFromInWarehouseOrder } from '@/pages/procurementReturnDetail/components/addGoodsSkuFromInWarehouseOrder/AddGoodsSkuFromInWarehouseOrder';

import { routerMap } from '@/router/routerMap';
import type { useOpenTab } from '@/hooks/useOpenTab';
export const getColumns = (props: {
  tableRef: RefObject<BizTableRef<BillPurchasePageQueryDTO>>;
  linkToInWarehouseDetail: (id: string) => void;
  purchaseData?: PurchaseConfigSaveParams;
  openTab: ReturnType<typeof useOpenTab>['openTab'];
}): TableColumnType<BillPurchasePageQueryDTO>[] => {
  const { tableRef, linkToInWarehouseDetail, purchaseData, openTab } = props;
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
            onClick={() => linkToInWarehouseDetail(id)}
            authId={{
              authId: '2061',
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
      title: '单据类型',
      dataIndex: 'billTypeText',
      key: 'billTypeText',
      sort: true,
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
      title: '创建来源',
      dataIndex: 'createTypeText',
      key: 'createTypeText',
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
    ...(purchaseData?.printCoordination
      ? [
          {
            width: ColumnWidth.Action,
            title: '业务对象',
            key: 'bizUserName',
          },
        ]
      : []),
    // {
    //   width: ColumnWidth.Remark,
    //   title: '店铺',
    //   dataIndex: 'shopName',
    //   key: 'shopName',
    // },
    {
      width: ColumnWidth.Remark,
      title: '单据金额',
      dataIndex: 'discountTotalAmount',
      key: 'discountTotalAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '本单欠款',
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
      width: ColumnWidth.Remark,
      title: '操作',
      key: 'operate',
      needExport: false,
      render: (_, record) => {
        const { id, billCreateType } = record;
        const operationList = [
          {
            label: (
              <CheckBeforeEdit
                authId="744"
                receiptType={BillTypeEnum.采购入库单}
                id={id}
                beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
              />
            ),
            key: 'edit',
            show: true,
            authId: '744',
          },
          {
            label: (
              <DeleteReceipt
                authId="746"
                receiptType={BillTypeEnum.采购入库单}
                id={id}
                tableRef={tableRef}
                beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
                deleteRequest={billDeletePurchaseBill}
              />
            ),
            key: 'del',
            show: true,
            authId: '746',
          },
          {
            label: (
              <AddGoodsSkuFromInWarehouseOrder
                form={null}
                defaultSelectRows={[record]}
                trigger={<TypographyV2.Link>退货</TypographyV2.Link>}
                initialSearchValues={{
                  billNo: record?.billNo,
                }}
                onOk={(list, cb, selectRow) => {
                  cb();
                  setTimeout(() => {
                    openTab(routerMap.procurementReturnAdd.route, {
                      tabSearch: {
                        selectSaleOrder: selectRow,
                        selectGoods: list,
                      },
                    });
                  }, 300);
                }}
              />
            ),
            key: 'return',
            show:
              record?.billStatus === DockingCloudWHBillStatusType.已确认 &&
              !record?.hasCompleteReturn,
            authId: authIdsMap.purchaseInWareHouseOrder.returnGoods,
          },
        ];
        return (
          <TableOperationGroup
            operationList={
              billCreateType === BillCreateTypeEnum.印刷申请单生成采购入库单
                ? []
                : operationList
            }
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (props: {
  departmentOptions: DepartmentListAllDTO[];
  purchaseData?: PurchaseConfigSaveParams;
}): QueryFormListItem[] => {
  const { departmentOptions, purchaseData } = props;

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
        fieldNames: { label: 'label', value: 'value' },
        request: basicSupplierMerchantSelectInputMore,
        params: {
          merchantSupplierTypeList: [
            TenantQueryNamePrintingType.普通供应商,
            TenantQueryNamePrintingType.出版社,
          ],
        },
      },
      formItemProps: {
        label: '供应商名称',
        name: 'supplierId',
      },
    },
    ...(purchaseData?.printCoordination
      ? [
          {
            type: 'supplierSelect',
            key: 'bizUserIdList',
            formItemProps: {
              label: '业务对象',
              name: 'bizUserIdList',
            },
            fieldProps: {
              request: basicSupplierMerchantSelectInput,
              params: {
                merchantSupplierTypeList: [TenantQueryNamePrintingType.印刷厂],
              },
            },
          },
        ]
      : []),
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
      key: 'billStatus',
      formItemProps: {
        label: '单据状态',
        name: 'billStatus',
      },
      fieldProps: {
        options: enumToOptions(CommonBillStatusType),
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
    key: 'billArrears',
    needDecimals: 2,
  },
  {
    key: 'totalWeight',
  },
];
