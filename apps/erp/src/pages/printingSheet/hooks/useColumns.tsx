import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { ColumnWidth, Typography, type TableColumnType } from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  publisherMerchantSelect,
  type PrintingBillVO,
} from '@slt/services';
import {
  DistributionTypeEnum,
  enumToOptions,
  GoodsCombineType,
  PLACEHOLDER,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import { useCallback, useMemo } from 'react';
import {
  ApplyBillStatusType,
  DeliveryStatusType,
  NotifyBillStatusType,
  QuoteStatusType,
  ReceiptStatusType,
  type PrintingSheetType,
} from '../types';
import {
  applySheetTableColumns,
  notifySheetTableColumns,
  sourceNumberSearchColumns,
} from '../utils/constants';
import { useOperationColumn } from './useOperationColumn';
import { GoodsSkuDistributionType } from '@/components/biz';

type UseColumnsOptions = {
  /** 印刷单类型：1、申请单  2、通知单 */
  sheetType: PrintingSheetType;
  tableRef: React.RefObject<BizTableRef<PrintingBillVO>>;
};

const { Text, Link } = Typography;

export const useColumns = (options: UseColumnsOptions) => {
  const { sheetType, tableRef } = options;
  const { openTab } = useOpenTab();

  const operationColumn = useOperationColumn({
    type: sheetType,
    tableRef,
  });

  const handleToDetail = useCallback(
    (record: PrintingBillVO) => {
      if (sheetType === 1) {
        openTab(routerMap.printingApplyForSheetDetail.route, {
          search: { id: record.id },
          tabSearch: record,
        });
      } else {
        openTab(routerMap.printingNotifySheetDetail.route, {
          search: { id: record.id },
          tabSearch: record,
        });
      }
    },
    [openTab, sheetType],
  );

  const billNoColumn = useMemo(
    () => ({
      width: ColumnWidth.Action,
      title: '单据编号',
      dataIndex: 'billNo',
      key: 'billNo',
      render: (text: string, record: PrintingBillVO) => {
        if (!text) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        return (
          <Link
            onClick={() => handleToDetail(record)}
            authId={{
              authId: sheetType === 1 ? '2223' : '2228',
              authType: 'text',
            }}
          >
            {text}
          </Link>
        );
      },
    }),
    [handleToDetail, sheetType],
  );

  const getSearchColumns = useCallback(() => {
    const commonSearchColumns: QueryFormListItem[] = [
      {
        type: 'input',
        key: 'billNo',
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
        },
      },
      {
        formItemProps: {
          label: sheetType === 1 ? '印刷厂' : '出版商',
          name: 'customerId',
        },
        key: 'customerId',
        type: 'supplierSelect',
        fieldProps: {
          manual: true,
          allowClear: true,
          request:
            sheetType === 1
              ? basicSupplierMerchantSelectInput
              : basicDistributorMerchantSelectInput,
          params:
            sheetType === 1
              ? {
                  cooperationStatus: 4,
                  merchantSupplierTypeList: [
                    TenantQueryNamePrintingType.印刷厂,
                  ],
                }
              : {
                  cooperationStatus: 4,
                },
        },
      },
      {
        formItemProps: {
          label: '委托出版社',
          name: 'entrustPublishHouseId',
        },
        key: 'entrustPublishHouseId',
        type: 'apiSelect',
        fieldProps: {
          placeholder: '请选择委托出版社',
          allowClear: true,
          manual: true,
          request: publisherMerchantSelect,
          fieldNames: {
            label: 'key',
            value: 'value',
          },
        },
      },
      {
        key: 'billDateTime',
        type: 'rangePicker',
        fieldProps: {
          showTime: true,
          needMinDate: true,
          format: defaultDateFormat.time,
          fieldNames: {
            start: 'billDateTimeStart',
            end: 'billDateTimeEnd',
          },
        },
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
        },
      },
      {
        type: 'select',
        key: 'billStatusList',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(
            sheetType === 1 ? ApplyBillStatusType : NotifyBillStatusType,
          ),
        },
        formItemProps: {
          label: '单据状态',
          name: 'billStatusList',
        },
      },
      {
        type: 'select',
        key: 'offerStatusList',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(QuoteStatusType),
        },
        formItemProps: {
          label: '报价状态',
          name: 'offerStatusList',
        },
      },
      {
        type: 'select',
        key: 'deliveryStatusList',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(DeliveryStatusType),
        },
        formItemProps: {
          label: '发货状态',
          name: 'deliveryStatusList',
        },
      },
      {
        type: 'select',
        key: 'receiveStatusList',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(ReceiptStatusType),
        },
        formItemProps: {
          label: '收货状态',
          name: 'receiveStatusList',
        },
      },
      {
        type: 'select',
        key: 'offerSample',
        fieldProps: {
          maxTagCount: 'responsive',
          options: [
            { label: '是', value: true },
            { label: '否', value: false },
          ],
        },
        formItemProps: {
          label: '是否提供样书',
          name: 'offerSample',
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'includeGoodsSkuIdList',
        fieldProps: {
          labelInValue: true,
          acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
        },
        formItemProps: {
          label: '包含商品',
          name: 'includeGoodsSkuIdList',
        },
      },
      {
        type: 'input',
        key: 'billRemark',
        formItemProps: {
          label: '单据备注',
          name: 'billRemark',
        },
      },
    ];
    if (sheetType === 2) {
      const len = commonSearchColumns.length;
      commonSearchColumns.splice(len - 2, 0, sourceNumberSearchColumns);
    }

    return commonSearchColumns;
  }, [sheetType]);

  const getColumns = useCallback(() => {
    if (sheetType === 1) {
      return [
        billNoColumn,
        ...applySheetTableColumns,
        operationColumn,
      ] as TableColumnType<PrintingBillVO>[];
    }

    return [
      billNoColumn,
      ...notifySheetTableColumns,
      operationColumn,
    ] as TableColumnType<PrintingBillVO>[];
  }, [sheetType, operationColumn, billNoColumn]);

  return {
    searchColumns: getSearchColumns(),
    columns: getColumns(),
  };
};
