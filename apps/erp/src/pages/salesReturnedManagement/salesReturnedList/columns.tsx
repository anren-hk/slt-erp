import { CheckBeforeEdit, DeleteReceipt } from '@/components/biz';
import type { TableColumnType } from '@slt/base-ui';
import {
  ConfirmButton,
  SysTooltip,
  TableOperationGroup,
  Typography,
  TypographyV2,
  msgSuccess,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';

import { getSourceTypesByBill } from '@/utils/bill';
import {
  basicSupplierMerchantSelectInputMore,
  billCheckCanEditOrDeleteSaleBill,
  billDeleteSaleBill,
  billSalesReturnBusinessType,
  stockSaleBillCancel,
  type DepartmentListAllDTO,
} from '@slt/services';
import {
  BillTypeEnum,
  DockingCloudWHBillStatusType,
  enumToOptions,
  PLACEHOLDER,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import dayjs from 'dayjs';
import type { RefObject } from 'react';
import { authIdsMap } from '@/constants/authIds';
import { net } from '@slt/net';

export const getColumns = (props: {
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  linkToSalesReturnDetail: (id: string) => void;
}): TableColumnType<CommonRecord>[] => {
  const { tableRef, linkToSalesReturnDetail } = props;
  return [
    {
      width: 'billNo',
      title: '单据编号',
      key: 'billNo',
      batchCopy: true,
      sort: true,
      render: (value, record) => {
        const { id } = record;
        return (
          <TypographyV2.Link
            copyable
            onClick={() => linkToSalesReturnDetail(id)}
            authId={{
              authId: '2050',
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
      sort: true,
    },
    {
      title: '单据类型',
      key: 'billTypeText',
      sort: true,
    },
    {
      title: '业务类型',
      key: 'businessTypeText',
      sort: true,
    },
    {
      title: '外部单号',
      key: 'extOriginalId',
      sort: true,
    },
    {
      title: '仓库',
      key: 'warehouseName',
    },
    {
      title: '客户',
      key: 'consumerName',
    },
    {
      title: '供应商',
      key: 'supplierName',
    },
    {
      title: '店铺',
      key: 'shopName',
    },
    {
      width: 'number',
      title: '商品总价',
      key: 'discountTotalAmount',
      sort: true,
    },
    {
      width: 'number',
      title: '退买家运费收入',
      key: 'returnFreightIncomeAmount',
      sort: true,
    },
    {
      width: 'number',
      title: '单据金额',
      key: 'billAmount',
      sort: true,
      titleRender: () => (
        <SysTooltip title="单据金额=商品总价+退买家运费收入">
          单据金额
        </SysTooltip>
      ),
    },
    {
      width: 'number',
      title: '退运费成本',
      key: 'freightCostAmount',
      sort: true,
      titleRender: () => (
        <SysTooltip title="分销/代销场景下上游退给我的运费">
          退运费成本
        </SysTooltip>
      ),
    },
    {
      width: 'number',
      title: '单据商品成本',
      key: 'billCostAmount',
      sort: true,
      titleRender: () => (
        <SysTooltip title="分销/代销业务类型的单据商品成本取采购金额合计值，其他业务类型的成本取商品成本">
          单据商品成本
        </SysTooltip>
      ),
    },
    {
      width: 'number',
      title: '毛利',
      key: 'netProfitAmount',
      sort: true,
      tooltips: '毛利=单据金额-退运费成本-单据商品成本',
    },
    {
      width: 'number',
      title: '单据优惠金额',
      key: 'discountAmount',
      sort: true,
    },
    {
      width: 'billNo',
      title: '原始订单号',
      key: 'resourcePlatformBillNo',
      batchCopy: true,
      sort: true,
      render: (value) =>
        value ? (
          <TypographyV2.Text copyable>{value}</TypographyV2.Text>
        ) : (
          PLACEHOLDER
        ),
    },
    {
      width: 'billNo',
      title: '关联售后单号',
      key: 'resourceBillNo',
      sort: true,
      batchCopy: true,
      render: (value) =>
        value ? (
          <TypographyV2.Text copyable>{value}</TypographyV2.Text>
        ) : (
          PLACEHOLDER
        ),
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
      title: '单据状态',
      key: 'billStatusText',
      sort: true,
    },
    {
      title: '单据来源',
      key: 'createTypeText',
      sort: true,
    },
    {
      width: 'remark',
      title: '单据备注',
      key: 'remark',
      sort: true,
    },
    {
      width: 'time',
      title: '创建时间',
      key: 'gmtCreate',
      sort: true,
    },
    {
      width: 'time',
      title: '最后更新时间',
      key: 'gmtModified',
      sort: true,
    },
    {
      width: 'time',
      title: '打印时间',
      key: 'printTime',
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
                    authId="884"
                    receiptType={BillTypeEnum.销售退货单}
                    id={id}
                    beforeCheckRequest={billCheckCanEditOrDeleteSaleBill}
                  />
                ),
                authId: '884',
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '提示',
                      content: '确定从云仓撤回单据？撤回后，单据不能再进行操作',
                      onOk: async () => {
                        const res = await net.fetch(
                          stockSaleBillCancel({ id: record.id }),
                        );
                        if (res.success) {
                          msgSuccess('撤回成功');
                          tableRef.current?.reload();
                        }
                      },
                    }}
                  >
                    {(onClick) => (
                      <Typography.Link onClick={onClick}>撤回</Typography.Link>
                    )}
                  </ConfirmButton>
                ),
                authId: authIdsMap.salesReturnedManagement.cancel,
                key: 'cancel',
                show:
                  record.billStatus ===
                  DockingCloudWHBillStatusType['待云仓处理'],
              },
              {
                label: (
                  <DeleteReceipt
                    receiptType={BillTypeEnum.销售退货单}
                    id={id}
                    authId="885"
                    tableRef={tableRef}
                    beforeCheckRequest={billCheckCanEditOrDeleteSaleBill}
                    deleteRequest={billDeleteSaleBill}
                  />
                ),
                authId: '885',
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

export const getSearchColumns = (props: {
  departmentOptions: DepartmentListAllDTO[];
}): QueryFormListItem[] => {
  const { departmentOptions } = props;

  return [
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
      type: 'input',
      key: 'no',
      formItemProps: {
        label: '单据/订单编号',
        name: 'no',
      },
    },
    {
      key: 'billNoList',
      type: 'batchInput',
      formItemProps: {
        label: '单据编号',
        name: 'billNoList',
      },
      fieldProps: {
        placeholder: '请输入单据编号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'collection',
      key: 'platformBillNoListCollection',
      settingsConfig: {
        label: '原始订单号',
        groupFields: ['resourcePlatformBillNoList', 'resourceBillNoList'],
      },
      fieldProps: {
        nameOptions: [
          {
            type: 'batchInput',
            formItemProps: {
              name: 'resourcePlatformBillNoList',
              label: '原始订单号',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
          {
            type: 'batchInput',
            formItemProps: {
              name: 'resourceBillNoList',
              label: '关联售后单号',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
        ],
      },
    },
    {
      type: 'clientTableSelect',
      key: 'customerIdList',
      fieldProps: {
        mode: 'multiple',
      },
      formItemProps: {
        label: '退货客户',
        name: 'customerIdList',
      },
    },
    {
      type: 'supplierTableSelect',
      key: 'supplierIdList',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 'responsive',
        fieldNames: { label: 'label', value: 'value' },
        params: {
          merchantSupplierTypeList: [
            TenantQueryNamePrintingType.普通供应商,
            TenantQueryNamePrintingType.出版社,
            TenantQueryNamePrintingType.印刷厂,
          ],
        },
        request: basicSupplierMerchantSelectInputMore,
      },
      formItemProps: {
        label: '供应商',
        name: 'supplierIdList',
      },
    },
    {
      type: 'warehouseTableSelect',
      key: 'warehouseIdList',
      fieldProps: {
        mode: 'multiple',
      },
      formItemProps: {
        label: '退回仓库',
        name: 'warehouseIdList',
      },
    },
    {
      key: 'shopIdList',
      type: 'shopTableSelect',
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择店铺',
      },
      formItemProps: {
        label: '店铺',
        name: 'shopIdList',
      },
    },
    {
      key: 'salesManIdList',
      type: 'staffTableSelect',
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择业务员',
      },
      formItemProps: {
        label: '业务员',
        name: 'salesManIdList',
      },
    },
    {
      type: 'apiSelect',
      key: 'businessTypeList',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 'responsive',
        request: billSalesReturnBusinessType,
        params: { billType: BillTypeEnum.销售退货单 },
      },
      formItemProps: {
        label: '业务类型',
        name: 'businessTypeList',
      },
    },
    {
      type: 'goodsTableSelect',
      key: 'skuIdList',
      formItemProps: { label: '包含商品', name: 'skuIdList' },
      fieldProps: {
        showDisabled: true,
        labelInValue: true,
      },
    },
    {
      type: 'select',
      key: 'billStatus',
      formItemProps: {
        label: '单据状态',
        name: 'billStatus',
      },
      fieldProps: {
        options: enumToOptions(DockingCloudWHBillStatusType),
      },
    },
    {
      type: 'select',
      key: 'createTypeList',
      formItemProps: {
        label: '单据来源',
        name: 'createTypeList',
      },
      fieldProps: {
        mode: 'multiple',
        options: getSourceTypesByBill('销售退货单'),
      },
    },
    {
      type: 'input',
      key: 'remark',
      formItemProps: {
        label: '单据备注',
        name: 'remark',
      },
    },
  ];
};

export const summaryData = [
  {
    key: 'billAmount',
    needDecimals: 2,
  },
  {
    key: 'discountAmount',
    needDecimals: 2,
  },
  {
    key: 'billCostAmount',
    needDecimals: 2,
  },
  {
    key: 'netProfitAmount',
    needDecimals: 2,
  },
  {
    key: 'discountTotalAmount',
    needDecimals: 2,
  },
  {
    key: 'returnFreightIncomeAmount',
    needDecimals: 2,
  },
  {
    key: 'freightCostAmount',
    needDecimals: 2,
  },
];
