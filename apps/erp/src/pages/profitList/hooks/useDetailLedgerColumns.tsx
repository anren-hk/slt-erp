import { type BizTableColumnType, type QueryFormListItem } from '@slt/biz-ui';
import { ColumnWidth, TypographyV2, type IOption } from '@slt/base-ui';
import { PLACEHOLDER, type CommonSelectEnumString } from '@slt/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import type {
  CategoryRecordDetailVO,
  FinanceCategoryRespVO,
} from '@slt/services';
import { useCallback, useState } from 'react';
import {
  getBusinessDataByBillData,
  getPageRouteByBillType,
  getSourceDataByBillData,
} from '@/utils/bill';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { billTypeOptions } from '../constants';

export const useDetailLedgerColumns = () => {
  const { openBillDetailTabByBillType, openTab } = useOpenTab();
  const [projectSelectData, setProjectSelectData] =
    useState<FinanceCategoryRespVO>();
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [createTypeList, setCreateTypeList] = useState<IOption[]>([]);

  const handleToBillDetail = (record: CategoryRecordDetailVO) => {
    if (record.billType && record.billId) {
      openBillDetailTabByBillType(record.billId, record.billType);
    }
  };

  /** 根据单据类型 跳转单据详情 */
  const handleToDetailByBillTypes = (record: CategoryRecordDetailVO) => {
    const billType = record.billType;
    const pageRoute = getPageRouteByBillType(billType);
    pageRoute &&
      openTab(pageRoute, {
        search: { id: record.billId },
      });
  };

  /** 选择单据类型 */
  const handleBillTypesChange = useCallback((keys: string[]) => {
    if (!billTypeOptions) {
      return;
    }

    const sourceTypeOptions = getSourceDataByBillData(
      keys,
      billTypeOptions,
      'sourceTypes',
    );
    const businessTypeOptions = getBusinessDataByBillData(
      keys,
      billTypeOptions,
      'businessTypes',
    );

    setBusinessTypes(businessTypeOptions);
    setCreateTypeList(sourceTypeOptions);
  }, []);

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      key: 'billDateRange',
      formItemProps: {
        label: '单据日期',
        name: 'billDateRange',
        rules: [{ required: true, message: '请选择单据日期' }],
      },
      fieldProps: {
        needMinDate: true,
        allowClear: false,
        format: 'YYYY-MM-DD',
        fieldNames: {
          start: 'startTime',
          end: 'endTime',
        },
      },
    },
    {
      type: 'projectSelect',
      key: 'categoryNos',
      formItemProps: {
        label: '项目选择',
        name: 'categoryNos',
        rules: [
          {
            required: true,
            message: '请选择项目',
          },
        ],
      },
      fieldProps: {
        labelInValue: true,
        allowClear: false,
        manual: true,
        onChange: (_: string, options: FinanceCategoryRespVO) => {
          setProjectSelectData(options);
        },
      },
    },
    {
      type: 'shopSelect',
      fieldProps: {
        mode: 'multiple',
        params: {
          permission: false,
        },
      },
      formItemProps: {
        label: '店铺',
        name: 'shopIdList',
      },
    },
    {
      type: 'clientSelect',
      formItemProps: {
        label: '客户',
        name: 'merchantBaseInfoIdList',
      },
      fieldProps: {
        mode: 'multiple',
        params: {
          permission: false,
        },
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '单据编号',
        name: 'billNoList',
      },
      fieldProps: {
        showConfig: false,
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
            value: '线上交易单号',
            fieldProps: {
              showConfig: false,
            },
            formItemProps: {
              label: '线上交易单号',
              name: 'resourceOnlineBillNoList',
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
        ],
      },
    },
    {
      formItemProps: {
        label: '单据类型',
        name: 'billTypeList',
      },
      type: 'select',
      fieldProps: {
        placeholder: '请选择单据类型',
        mode: 'multiple',
        allowClear: true,
        maxTagCount: 'responsive',
        options: billTypeOptions,
        onChange: handleBillTypesChange,
      },
    },
    {
      formItemProps: {
        label: '业务类型',
        name: 'businessTypeList',
      },
      type: 'select',
      fieldProps: {
        placeholder: '请先选择单据类型',
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: businessTypes,
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '单据来源',
        name: 'sourceTypeList',
      },
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: createTypeList,
      },
    },
  ];

  const tableColumns: BizTableColumnType<CategoryRecordDetailVO>[] = [
    {
      title: '单据日期',
      key: 'billDateTime',
      width: ColumnWidth.Time,
    },
    {
      title: '单据编号',
      key: 'billNo',
      width: ColumnWidth.Phone,
      batchCopy: true,
      render: (text: string, record: CategoryRecordDetailVO) => {
        if (record?.billNo) {
          return (
            <TypographyV2.Link
              onClick={() => handleToBillDetail(record)}
              ellipsis
              title={text}
              copyable
            >
              {text}
            </TypographyV2.Link>
          );
        } else {
          return PLACEHOLDER;
        }
      },
    },
    {
      title: '单据类型',
      key: 'billTypeText',
    },
    {
      title: '业务类型',
      key: 'businessTypeText',
    },
    {
      title: '客户',
      key: 'customerName',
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
      width: 'billNo',
      title: '线上交易单号',
      key: 'resourceOnlineBillNo',
      batchCopy: true,
      rowCopy: true,
    },
    {
      width: 'billNo',
      title: '内部订单号',
      key: 'resourceBillNo',
      render: (value: string) => {
        return value ? (
          <OrderDetails saleOrderId={value} text={value} copyable />
        ) : null;
      },
      batchCopy: true,
    },
    {
      width: 'billNo',
      title: '原始订单号',
      key: 'resourcePlatformBillNo',
      batchCopy: true,
      rowCopy: true,
    },
    {
      title: '单据备注',
      key: 'remark',
      width: ColumnWidth.Remark,
    },
    {
      title: '发生额',
      key: 'amount',
      width: ColumnWidth.Number,
    },
    {
      title: '余额',
      key: 'remainingSum',
      width: ColumnWidth.Number,
    },
    {
      title: '业务员',
      key: 'saleManName',
    },
    {
      title: '部门',
      key: 'departmentName',
    },
  ];

  return {
    searchColumns,
    tableColumns,
    projectSelectData,
    setProjectSelectData,
    handleBillTypesChange,
  } as const;
};
