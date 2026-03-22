/**
 * 单据收付款统计 - 主要业务逻辑Hook
 */

import { useMemo, useRef, useState, useCallback } from 'react';
import { Form } from '@slt/base-ui';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import type {
  BillReceiptPaymentStatisticsPageParams,
  BillReceiptPaymentStatisticsDTO,
} from '@slt/services';
import type { QueryFormValues } from '../types';
import { basicSupplierMerchantSelectInput } from '@slt/services';

import { settlementStatusOptions } from '../constants';
import { getBillTypeOptions, getBusinessDataByBillData } from '@/utils/bill';
import {
  getDateTimeRangesMap,
  type CommonSelectEnumString,
  SupplierType,
  TenantQueryNamePrintingType,
  BillBusinessType,
} from '@slt/utils';
import { useColumns } from '../columns';
import { useSettlementDetailModal } from './useSettlementDetailModal';
import dayjs from 'dayjs';
import { useTabSearch } from '@/store/system';
import { useTabRefresh } from '@/hooks/useTabRefresh';

const defaultInitialValues = {
  billDateRange: getDateTimeRangesMap()?.last7Days,
  startTime: formatDateAndTime(dayjs().startOf('day').subtract(6, 'd'), 'YMD'),
  endTime: formatDateAndTime(dayjs().endOf('day'), 'YMD'),
};

export const useBillReceiptPaymentLogic = () => {
  const [form] = Form.useForm<QueryFormValues>();
  const { tabSearch } = useTabSearch<
    QueryFormValues & { isOnlyTabSearch?: boolean }
  >();
  const tableRef = useRef<BizTableRef<BillReceiptPaymentStatisticsDTO>>(null);
  const [selectedBillTypes, setSelectedBillTypes] = useState<string[]>([]);
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  // 结算详情弹窗逻辑
  const {
    visible: settlementDetailVisible,
    billInfo: settlementBillInfo,
    showModal: showSettlementDetail,
    hideModal: hideSettlementDetail,
  } = useSettlementDetailModal();

  // 表格列配置
  const { columns } = useColumns({
    onViewSettlementDetail: showSettlementDetail,
  });

  // 复用客户对账的单据类型配置
  const billTypeOptions = useMemo(() => {
    const nameKeys = [
      '销售出库单',
      '销售退货单',
      '采购入库单',
      '采购退货单',
      '费用单',
      '其他收入单',
      '调账单',
      '期初应收单',
      '期初应付单',
    ];
    return getBillTypeOptions(nameKeys);
  }, []);

  // 选择单据类型时更新业务类型选项
  const handleBillTypesChange = useCallback(
    (keys: string[]) => {
      setSelectedBillTypes(keys || []);
      if (!billTypeOptions || !keys?.length) {
        setBusinessTypes([]);
        form.setFieldValue('businessTypes', undefined);
        return;
      }

      const businessTypeOptions = getBusinessDataByBillData(
        keys,
        billTypeOptions,
        'businessTypes',
        undefined,
        [BillBusinessType.费用单现金费用, BillBusinessType.其他收入单现金收入],
      );
      setBusinessTypes(businessTypeOptions);
      form.setFieldValue('businessTypes', undefined);
    },
    [billTypeOptions, form],
  );

  // 搜索表单配置 - 支持所有 FormItemConfigType 类型
  const searchColumns: QueryFormListItem[] = [
    {
      key: 'billDateRange',
      type: 'rangePicker', // 日期范围选择器
      colProps: { span: 6 },
      formItemProps: {
        label: '单据日期',
        name: 'billDateRange',
      },
      fieldProps: {
        placeholder: ['开始日期', '结束日期'],
        showTime: false,
        format: 'YYYY-MM-DD',
        fieldNames: {
          start: 'startTime',
          end: 'endTime',
        },
      },
    },
    {
      key: 'customerIdList',
      type: 'clientTableSelect',
      colProps: { span: 6 },
      formItemProps: {
        label: '客户',
        name: 'customerIdList',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择客户',
        allowClear: true,
      },
    },
    {
      key: 'supplierIdList',
      type: 'supplierTableSelect',
      colProps: { span: 6 },
      formItemProps: {
        label: '供应商',
        name: 'supplierIdList',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择供应商',
        allowClear: true,
        request: basicSupplierMerchantSelectInput,
        fieldNames: { label: 'key', value: 'value' },
        selectTableProps: {
          selectField: 'key',
        },
        params: {
          supplierType: SupplierType.全部,
          merchantSupplierTypeList: [
            TenantQueryNamePrintingType.普通供应商,
            TenantQueryNamePrintingType.出版社,
          ],
        },
      },
    },
    {
      key: 'shopIds',
      type: 'shopTableSelect',
      colProps: { span: 6 },
      formItemProps: {
        label: '店铺',
        name: 'shopIds',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择店铺',
        allowClear: true,
      },
    },
    {
      key: 'billNoList',
      type: 'batchInput',
      colProps: { span: 6 },
      formItemProps: {
        label: '单据编号',
        name: 'billNoList',
      },
      fieldProps: {
        placeholder: '请输入单据编号，多个用换行分隔',
        rows: 2,
      },
    },
    {
      type: 'collection',
      fieldProps: {
        nameOptions: [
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
            value: '关联售后订单号',
            fieldProps: {
              showConfig: false,
            },
            formItemProps: {
              label: '关联售后订单号',
              name: 'afterSaleOrderNoList',
            },
          },
        ],
      },
    },
    {
      key: 'financeBillNoList',
      type: 'input',
      colProps: { span: 6 },
      formItemProps: {
        label: '收付款单号',
        name: 'financeBillNoList',
      },
      fieldProps: {
        placeholder: '请输入收付款单号',
        allowClear: true,
      },
    },
    {
      key: 'receiveStatusList',
      type: 'select',
      colProps: { span: 6 },
      formItemProps: {
        label: '结算状态',
        name: 'receiveStatusList',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择结算状态',
        options: settlementStatusOptions,
        allowClear: true,
      },
    },
    // 复用客户对账的单据类型配置
    {
      key: 'billTypes',
      type: 'select',
      colProps: { span: 6 },
      formItemProps: {
        label: '单据类型',
        name: 'billTypes',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择单据类型',
        options: billTypeOptions,
        allowClear: true,
        onChange: handleBillTypesChange,
        maxTagCount: 1,
      },
    },
    {
      key: 'businessTypes',
      type: 'select',
      colProps: { span: 6 },
      formItemProps: {
        label: '业务类型',
        name: 'businessTypes',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: selectedBillTypes.length
          ? '请选择业务类型'
          : '请先选择单据类型',
        options: businessTypes,
        disabled: !selectedBillTypes.length,
        allowClear: true,
        maxTagCount: 1,
      },
    },
    {
      key: 'salesManIdList',
      type: 'staffTableSelect',
      colProps: { span: 6 },
      formItemProps: {
        label: '业务员',
        name: 'salesManIdList',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择业务员',
        allowClear: true,
        params: {
          enable: true,
        },
      },
    },
    {
      key: 'remark',
      type: 'input',
      colProps: { span: 6 },
      formItemProps: {
        label: '单据备注',
        name: 'remark',
      },
      fieldProps: {
        placeholder: '请输入单据备注关键词',
        allowClear: true,
      },
    },
  ];

  const beforeSearchData = (data: BillReceiptPaymentStatisticsPageParams) => {
    const processedData = {
      ...data,
    };
    // 处理日期范围
    if (data.billDateRange) {
      processedData.startTime = formatDateAndTime(
        data.billDateRange[0],
        'YMDStart',
      );
      processedData.endTime = formatDateAndTime(
        data.billDateRange[1],
        'YMDEnd',
      );
    }

    return processedData;
  };

  const initialValues = useMemo(() => {
    if (!tabSearch) {
      return defaultInitialValues;
    }

    const { isOnlyTabSearch, ...restTabSearch } = tabSearch;
    if (isOnlyTabSearch) {
      const { billTypes } = restTabSearch;
      if (billTypes) {
        handleBillTypesChange(billTypes);
      }

      const fields = form.getFieldsValue();
      const undefinedValues = Object.keys(fields).reduce(
        (acc: CommonRecord, fieldName) => {
          acc[fieldName] = undefined;
          return acc;
        },
        {},
      );
      form.setFieldsValue({ ...undefinedValues, ...restTabSearch });
      return restTabSearch;
    }

    const formInitialValues = {
      ...defaultInitialValues,
      ...tabSearch,
    } as QueryFormValues;
    const { billTypes } = formInitialValues;
    if (billTypes) {
      handleBillTypesChange(billTypes);
    }

    form.setFieldsValue(formInitialValues);
    return formInitialValues;
  }, [tabSearch, form, handleBillTypesChange]);

  return {
    form,
    initialValues,
    tableRef,
    searchColumns,
    columns,
    settlementDetailVisible,
    settlementBillInfo,
    hideSettlementDetail,
    beforeSearchData,
  };
};
