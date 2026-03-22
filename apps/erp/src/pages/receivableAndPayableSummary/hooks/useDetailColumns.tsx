import { useOpenTab } from '@/hooks/useOpenTab';
import {
  ColumnWidth,
  SysTooltip,
  Typography,
  TypographyV2,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  purchaseConfigQueryService,
  stockContrastGetDetailEnums,
  type ResponseDetailData,
} from '@slt/services';
import {
  PLACEHOLDER,
  TenantQueryNamePrintingType,
  UserType,
  type CommonSelectEnumString,
} from '@slt/utils';
import { useMemo, useState } from 'react';
import { EOperation } from '../types';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { useUserInfo } from '@/store/system';
import { useQuery } from '@slt/net-query';
import { getBusinessDataByBillData } from '@/utils/bill';

export const useDetailColumns = (detailType: EOperation) => {
  const { openBillDetailTabByBillType } = useOpenTab();
  const userInfo = useUserInfo();
  const isSupplier = useMemo(
    () => userInfo?.tenantType === UserType['供应商'],
    [userInfo?.tenantType],
  );
  const isPrintingPlant = useMemo(
    () => userInfo?.tenantType === UserType['印刷厂'],
    [userInfo?.tenantType],
  );
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());

  const { data: typesList } = useQuery(stockContrastGetDetailEnums());
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );

  const billTypeOptions = useMemo(() => {
    switch (detailType) {
      case EOperation.应收明细:
        return typesList?.billTypes;
      case EOperation.预收明细:
        return typesList?.advanceBillTypes;
      case EOperation.应付明细:
        return typesList?.supplierReconciliationEnums;
      case EOperation.预付明细:
        return typesList?.supplierAdvanceBillTypes;
    }
  }, [detailType, typesList]);

  const customerSearch = useMemo((): QueryFormListItem => {
    switch (detailType) {
      case EOperation.应收明细:
      case EOperation.预收明细:
        return {
          type: 'clientTableSelect',
          key: 'customer',
          formItemProps: {
            label: '客户',
            name: 'customer',
            rules: [{ required: true, message: '请选择客户' }],
          },
          fieldProps: { labelInValue: true },
        };
      case EOperation.应付明细:
      case EOperation.预付明细:
        return {
          type: 'supplierTableSelect',
          key: 'customer',
          formItemProps: {
            label: '供应商',
            name: 'customer',
            rules: [{ required: true, message: '请选择供应商' }],
          },
          fieldProps: {
            labelInValue: true,
            allowClear: false,
            request: basicSupplierMerchantSelectInput,
            selectTableProps: {
              selectField: 'key',
            },
            params: {
              ...(purchaseData?.printCoordination
                ? {
                    supplierType: 2,
                    merchantSupplierTypeList: [
                      TenantQueryNamePrintingType.普通供应商,
                      TenantQueryNamePrintingType.出版社,
                    ],
                  }
                : {
                    supplierType: 2,
                    merchantSupplierTypeList: [
                      TenantQueryNamePrintingType.普通供应商,
                      TenantQueryNamePrintingType.出版社,
                      TenantQueryNamePrintingType.印刷厂,
                    ],
                  }),
            },
          },
        };
    }
  }, [detailType, purchaseData?.printCoordination]);

  const businessObjectSearch = useMemo<QueryFormListItem[]>(() => {
    switch (detailType) {
      case EOperation.应收明细:
      case EOperation.预收明细: {
        if (isPrintingPlant) {
          return [
            {
              type: 'clientSelect',
              key: 'bizUserIds',
              formItemProps: {
                label: '业务对象',
                name: 'bizUserIds',
              },
              fieldProps: {
                request: basicDistributorMerchantSelectInput,
                params: {
                  merchantCustomerTypeList: [1, 2, 3],
                },
              },
            },
          ];
        }
        return [];
      }
      case EOperation.应付明细:
      case EOperation.预付明细:
        if (purchaseData?.printCoordination) {
          return [
            {
              type: 'supplierSelect',
              key: 'bizUserIds',
              formItemProps: {
                label: '业务对象',
                name: 'bizUserIds',
              },
              fieldProps: {
                request: basicSupplierMerchantSelectInput,
                params: {
                  supplierType: 2,
                  merchantSupplierTypeList: [
                    TenantQueryNamePrintingType.印刷厂,
                  ],
                },
              },
            },
          ];
        }
        return [];
    }
  }, [detailType, isPrintingPlant, purchaseData]);

  /** 单据类型查询条件 */
  const billTypeSearch = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'select',
        key: 'billTypes',
        formItemProps: {
          label: '单据类型',
          name: 'billTypes',
        },
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: billTypeOptions,
          onChange: (keys: string[]) => {
            if (!billTypeOptions) {
              return;
            }

            const businessTypes = getBusinessDataByBillData(
              keys,
              billTypeOptions,
            );
            setBusinessTypes(businessTypes);
          },
        },
      },
      {
        type: 'select',
        key: 'businessTypes',
        formItemProps: {
          label: '业务类型',
          name: 'businessTypes',
        },
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: businessTypes,
          placeholder: '请先选择单据类型',
        },
      },
    ];
  }, [billTypeOptions, businessTypes]);

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'rangePicker',
        key: 'billDateRange',
        formItemProps: {
          label: '单据日期',
          name: 'billDateRange',
        },
        fieldProps: {
          needMinDate: true,
          placeholder: '请选择时间范围',
          allowClear: true,
          startFormat: 'YYYY-MM-DD 00:00:00',
          endFormat: 'YYYY-MM-DD 23:59:59',
          fieldNames: {
            start: 'startTime',
            end: 'endTime',
          },
        },
      },
      customerSearch,
      ...businessObjectSearch,
      {
        type: 'batchInput',
        key: 'billNoList',
        formItemProps: {
          label: '单据编号',
          name: 'billNoList',
        },
        fieldProps: {
          allowClear: true,
          showConfig: false,
        },
      },
      {
        type: 'collection',
        fieldProps: {
          nameOptions: [
            {
              type: 'batchInput',
              value: '内部订单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '内部订单号',
                name: 'resourceBillNoList',
              },
            },
            {
              type: 'batchInput',
              value: '原始订单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '原始订单号',
                name: 'resourcePlatformBillNoList',
              },
            },
            {
              type: 'batchInput',
              value: '线上交易单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '线上交易单号',
                name: 'resourceOnlineBillNoList',
              },
            },
          ],
        },
      },
      {
        key: 'shopIds',
        type: 'shopTableSelect',
        fieldProps: {
          placeholder: '请选择店铺',
          mode: 'multiple',
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIds',
        },
      },
      ...billTypeSearch,
      ...([EOperation.应付明细, EOperation.应收明细].includes(detailType)
        ? [
            {
              key: 'occurAmountNotZero',
              type: 'select',
              fieldProps: {
                placeholder: '请选择',
                options: [{ label: '发生额为0不显示', value: 1 }],
              },
              formItemProps: {
                label: '发生额过滤',
                name: 'occurAmountNotZero',
              },
            },
          ]
        : []),
    ],
    [customerSearch, businessObjectSearch, billTypeSearch, detailType],
  );

  const businessObjectColumn = useMemo(() => {
    switch (detailType) {
      case EOperation.应收明细:
      case EOperation.预收明细: {
        if (isPrintingPlant) {
          return [
            {
              width: ColumnWidth.Action,
              title: '业务对象',
              key: 'bizUserName',
            },
          ];
        }
        return [];
      }
      case EOperation.应付明细:
      case EOperation.预付明细:
        if (purchaseData?.printCoordination) {
          return [
            {
              width: ColumnWidth.Action,
              title: '业务对象',
              key: 'bizUserName',
            },
          ];
        }
        return [];
    }
  }, [detailType, isPrintingPlant, purchaseData]);

  const billTypeCustomerName = useMemo(() => {
    switch (detailType) {
      case EOperation.应收明细:
      case EOperation.预收明细:
        return '客户';
      case EOperation.应付明细:
      case EOperation.预付明细:
        return '供应商';
    }
  }, [detailType]);

  const billTypeAmountText = useMemo(() => {
    switch (detailType) {
      case EOperation.应收明细:
        return '应收';
      case EOperation.预收明细:
        return '预收';
      case EOperation.应付明细:
        return '应付';
      case EOperation.预付明细:
        return '预付';
    }
  }, [detailType]);

  const amountKey = useMemo(() => {
    switch (detailType) {
      case EOperation.应收明细:
      case EOperation.应付明细:
        return 'occurAmount';
      case EOperation.预收明细:
      case EOperation.预付明细:
        return 'advanceAmount';
    }
  }, [detailType]);

  const balanceKey = useMemo(() => {
    switch (detailType) {
      case EOperation.应收明细:
      case EOperation.应付明细:
        return 'balanceReceivable';
      case EOperation.预收明细:
      case EOperation.预付明细:
        return 'balanceAdvance';
    }
  }, [detailType]);

  const tableColumns = useMemo<TableColumnType<ResponseDetailData>[]>(() => {
    return [
      {
        width: ColumnWidth.Action,
        title: `${billTypeCustomerName}名称`,
        key: 'customerName',
      },
      {
        width: ColumnWidth.Number,
        title: `${billTypeCustomerName}编码`,
        key: 'customerCode',
      },
      {
        width: ColumnWidth.Action,
        title: `${billTypeCustomerName}标签`,
        key: 'customerTag',
        render: (tag: string[] | undefined) => {
          return <Typography.Text>{tag ? tag.join(',') : '-'}</Typography.Text>;
        },
      },
      {
        width: ColumnWidth.Time,
        title: '单据日期',
        key: 'billDateTime',
      },
      {
        width: ColumnWidth.Number,
        title: '单据编号',
        key: 'billNo',
        batchCopy: true,
        render: (_: unknown, record) => {
          if (record?.billNo) {
            if (
              detailType === EOperation.预付明细 &&
              userInfo?.tenantType === UserType.客户
            ) {
              // 分销商视角，预付明细单据编号不支持点击，仅显示
              return record.billNo;
            }

            const onClick = () => {
              if (record.billType && record.billId) {
                openBillDetailTabByBillType(record.billId, record.billType);
              }
            };
            return (
              <TypographyV2.Link
                copyable
                onClick={onClick}
                style={{
                  color: (
                    EOperation.应付明细 === detailType ? !isSupplier : false
                  )
                    ? 'black'
                    : undefined,
                }}
                disabled={
                  EOperation.应付明细 === detailType ? !isSupplier : false
                }
              >
                {record?.billNo}
              </TypographyV2.Link>
            );
          } else {
            return PLACEHOLDER;
          }
        },
      },
      {
        width: ColumnWidth.Common,
        title: '单据类型',
        key: 'billTypeName',
      },
      {
        width: ColumnWidth.Action,
        title: '业务类型',
        key: 'businessName',
      },
      ...businessObjectColumn,
      {
        width: ColumnWidth.Action,
        title: '业务员',
        key: 'salesManName',
      },
      {
        width: ColumnWidth.Action,
        title: '部门',
        key: 'departmentName',
      },
      {
        width: ColumnWidth.Action,
        title: '店铺',
        key: 'shopName',
      },
      {
        width: ColumnWidth.Action,
        title: '线上交易单号',
        key: 'resourceOnlineBillNo',
        batchCopy: true,
        render: (value) =>
          value ? (
            <TypographyV2.Text copyable>{value}</TypographyV2.Text>
          ) : (
            PLACEHOLDER
          ),
      },
      {
        width: ColumnWidth.Action,
        title: '内部订单号',
        key: 'resourceBillNo',
        batchCopy: true,
        render: (value?: string) => {
          return value ? (
            <OrderDetails saleOrderId={value} text={value} copyable />
          ) : null;
        },
      },
      {
        width: ColumnWidth.Action,
        title: '原始订单号',
        key: 'resourcePlatformBillNo',
        batchCopy: true,
        render: (value) =>
          value ? (
            <TypographyV2.Text copyable>{value}</TypographyV2.Text>
          ) : (
            PLACEHOLDER
          ),
      },
      {
        width: ColumnWidth.Remark,
        title: '单据备注',
        key: 'remark',
      },
      {
        width: ColumnWidth.Number,
        title: `${billTypeAmountText}发生额`,
        key: amountKey,
        titleRender: () => (
          <SysTooltip
            title={`${billTypeAmountText}发生额指的是查询时间范围内对该${billTypeCustomerName}收的${billTypeAmountText}款合计`}
          >{`${billTypeAmountText}发生额`}</SysTooltip>
        ),
        render: (value: number) => (
          <Typography.Text>{value > 0 ? '+' + value : value}</Typography.Text>
        ),
      },
      {
        width: ColumnWidth.Number,
        title: `${billTypeAmountText}余额`,
        key: balanceKey,
        titleRender: () => (
          <SysTooltip
            title={`${billTypeAmountText}余额=此前${billTypeAmountText}+${billTypeAmountText}发生额`}
          >{`${billTypeAmountText}余额`}</SysTooltip>
        ),
      },
    ];
  }, [
    billTypeCustomerName,
    businessObjectColumn,
    billTypeAmountText,
    amountKey,
    balanceKey,
    userInfo?.tenantType,
    detailType,
    isSupplier,
    openBillDetailTabByBillType,
  ]);

  return {
    amountKey,
    searchColumns,
    tableColumns,
  };
};
