import {
  CheckBeforeEdit,
  DeleteReceipt,
  ModifyDatePickerChoose,
} from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';
import { getSourceTypesByBill } from '@/utils/bill';
import type { TableColumnType } from '@slt/base-ui';
import {
  ConfirmButton,
  inputNumberProps,
  msgSuccess,
  SysTooltip,
  TableOperationGroup,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  basicSupplierMerchantSelectInputMore,
  billCheckCanEditOrDeleteSaleBill,
  billDeleteSaleBill,
  billQuerySaleBusinessTypes,
  distributorMerchantSelectInputMore,
  iacUserSelectInputMore,
  stockSaleBillCancel,
  stockSaleBillPageQuery,
  type BillSalePageQueryDTO,
} from '@slt/services';
import {
  BillSourceType,
  BillTypeEnum,
  DockingCloudWHBillStatusType,
  enumToOptions,
  PLACEHOLDER,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import dayjs from 'dayjs';
import type { RefObject } from 'react';

export const getColumns = (props: {
  tableRef: RefObject<BizTableRef<BillSalePageQueryDTO>>;
  linkToOutWarehouseDetail: (id: string) => void;
}): TableColumnType<BillSalePageQueryDTO>[] => {
  const { tableRef, linkToOutWarehouseDetail } = props;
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
            onClick={() => linkToOutWarehouseDetail(id)}
            authId={{
              authId: '2049',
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
      width: 'time',
      title: '还款到期时间',
      key: 'settlementTime',
      sort: true,
      render: (value: string, record) => {
        return (
          <ModifyDatePickerChoose
            tableRef={tableRef}
            record={record}
            value={value}
            updateFunc={stockSaleBillPageQuery}
            authId={authIdsMap.outWarehouseManagement.edit}
          />
        );
      },
    },
    {
      width: 'time',
      title: '剩余还款天数',
      key: 'settlementDaysRemaining',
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
      title: '运费收入',
      key: 'freightAmount',
      sort: true,
    },
    {
      width: 'number',
      title: '单据金额',
      key: 'billAmount',
      titleRender: () => (
        <SysTooltip title="单据金额=商品总价+运费收入">单据金额</SysTooltip>
      ),
    },
    {
      width: 'number',
      title: '本单欠款',
      key: 'receivedArrears',
      sort: true,
    },
    {
      width: 'number',
      title: '实际运费成本',
      key: 'freightCostAmount',
      sort: true,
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
      tooltips: '毛利=单据金额-实际运费成本-单据商品成本',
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
      title: '内部订单号',
      key: 'resourceBillNo',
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
      title: '业务员',
      key: 'salesManName',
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
                    authId="785"
                    receiptType={BillTypeEnum.销售出库单}
                    id={id}
                    beforeCheckRequest={billCheckCanEditOrDeleteSaleBill}
                  />
                ),
                key: 'edit',
                show: true,
                authId: '785',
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
                authId: authIdsMap.outWarehouseManagement.cancel,
                key: 'cancel',
                show:
                  record.billStatus ===
                  DockingCloudWHBillStatusType['待云仓处理'],
              },
              {
                label: (
                  <DeleteReceipt
                    authId="787"
                    receiptType={BillTypeEnum.销售出库单}
                    id={id}
                    tableRef={tableRef}
                    beforeCheckRequest={billCheckCanEditOrDeleteSaleBill}
                    deleteRequest={billDeleteSaleBill}
                  />
                ),
                key: 'del',
                show: true,
                authId: '787',
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (
  hasPrintCoordination: boolean,
): QueryFormListItem[] => {
  const createTypeListOptions = getSourceTypesByBill('销售出库单');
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
      key: 'resourcePlatformBillNoList',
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
              label: '内部订单号',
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
        label: '客户名称',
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
        label: '仓库',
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
        placeholder: '请选择业务员',
        mode: 'multiple',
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
        // NOTE:v1.6补丁，由后端屏蔽印刷协同
        request: billQuerySaleBusinessTypes,
      },
      formItemProps: {
        label: '业务类型',
        name: 'businessTypeList',
      },
    },
    {
      type: 'goodsTableSelect',
      key: 'skuIdList',
      fieldProps: {
        showDisabled: true,
        labelInValue: true,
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
        options: hasPrintCoordination
          ? createTypeListOptions
          : createTypeListOptions?.filter(
              (item) => item.value !== BillSourceType.印刷生成,
            ),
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
    {
      type: 'rangePicker',
      key: 'settlementTime',
      formItemProps: {
        label: '还款到期时间',
        name: 'settlementTime',
      },
      fieldProps: {
        needMinDate: true,
        fieldNames: {
          start: 'settlementTimeStart',
          end: 'settlementTimeEnd',
        },
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
      },
    },

    {
      type: 'rangeInputNumber',
      key: 'settlementDaysRemaining',
      formItemProps: {
        label: '剩余还款天数',
        name: 'settlementDaysRemaining',
      },
      fieldProps: {
        fieldNames: {
          start: 'startSettlementDaysRemaining',
          end: 'endSettlementDaysRemaining',
        },
        ...inputNumberProps.int,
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
    key: 'receivedArrears',
    needDecimals: 2,
  },
  {
    key: 'freightAmount',
    needDecimals: 2,
  },
  {
    key: 'freightCostAmount',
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
];
