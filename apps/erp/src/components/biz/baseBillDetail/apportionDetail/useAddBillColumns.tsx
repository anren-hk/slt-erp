import { useOpenTab } from '@/hooks/useOpenTab';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { OrderDetails as AfterSaleDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import {
  getBillTypeOptions,
  getBusinessDataByBillData,
  getPageRouteByBillType,
  getSourceDataByBillData,
} from '@/utils/bill';
import { Typography, type IOption, type TableColumnType } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  iacUserSelectInputMore,
  type ContrastRecordRespVO,
} from '@slt/services';
import { PLACEHOLDER, UserType, type CommonSelectEnumString } from '@slt/utils';
import { useState } from 'react';
import { useUserInfo } from '@/store/system';

const billTypeOptions = getBillTypeOptions(['销售出库单', '销售退货单']);

export const useAddBillColumns = (options: { shopId?: IOption }) => {
  const { shopId } = options;
  const userInfo = useUserInfo();
  const { openTab } = useOpenTab();

  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [createTypeList, setCreateTypeList] = useState<IOption[]>([]);

  /** 根据单据类型 跳转单据详情 */
  const handleToDetailByBillTypes = (record: ContrastRecordRespVO) => {
    const billType = record.billType;
    const pageRoute = getPageRouteByBillType(billType);
    pageRoute &&
      openTab(pageRoute, {
        search: { id: record.billId },
      });
  };

  /** 选择单据类型 */
  const handleBillTypesChange = (keys: string[]) => {
    const businessTypes = getBusinessDataByBillData(
      keys,
      billTypeOptions,
      'businessTypes',
    );
    const sourceTypeOptions = getSourceDataByBillData(
      keys,
      billTypeOptions,
      'sourceTypes',
    );

    setBusinessTypes(businessTypes);
    setCreateTypeList(sourceTypeOptions);
  };

  const addBillSearchColumns: QueryFormListItem[] = [
    {
      formItemProps: {
        label: '时间范围',
        name: 'timeRange',
      },
      key: 'timeRange',
      type: 'rangePicker',
      fieldProps: {
        needMinDate: true,
        placeholder: '请选择时间',
        allowClear: true,
        fieldNames: {
          start: 'startTime',
          end: 'endTime',
        },
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
      },
    },
    {
      type: 'batchInput',
      key: 'billNoList',
      formItemProps: {
        label: '单据编号',
        name: 'billNoList',
      },
      fieldProps: {
        placeholder: '请输入单据编号',
        allowClear: true,
        vagueTypeName: 'billNoMatchType',
      },
    },
    {
      type: 'collection',
      fieldProps: {
        nameOptions: [
          {
            type: 'batchInput',
            formItemProps: {
              label: '原始订单号',
              name: 'resourcePlatformBillNoList',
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
              label: '内部订单号',
              name: 'resourceBillNoList',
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
              label: '线上交易单号',
              name: 'resourceOnlineBillNoList',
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
      key: 'shopIds',
      type: 'shopSelect',
      formItemProps: {
        label: '店铺',
        name: 'shopIds',
      },
      fieldProps: {
        placeholder: '请选择店铺',
        mode: 'multiple',
        maxTagCount: 'responsive',
        disabled: shopId ? true : false,
      },
    },
    {
      formItemProps: {
        label: '单据类型',
        name: 'billTypes',
      },
      key: 'billTypes',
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
        name: 'businessTypes',
      },
      key: 'businessTypes',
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
      key: 'sourceTypes',
      formItemProps: {
        label: '单据来源',
        name: 'sourceTypes',
      },
      fieldProps: {
        placeholder: '请先选择单据类型',
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: createTypeList,
      },
    },
    {
      key: 'salesManIds',
      type: 'staffSelect',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 'responsive',
        allowClear: true,
        placeholder: '请选择业务员',
        fieldNames: { label: 'label', value: 'value' },
        request: iacUserSelectInputMore,
      },
      formItemProps: {
        label: '业务员',
        name: 'salesManIds',
      },
    },
  ];

  const addBillColumns: TableColumnType<ContrastRecordRespVO>[] = [
    {
      width: 'time',
      title: '单据日期',
      key: 'billDateTime',
    },
    {
      width: 'billNo',
      title: '单据编号',
      key: 'billNo',
      render: (text: string, record) => {
        return text ? (
          <Typography.Link
            copyable
            disabled={userInfo?.tenantType === UserType['客户']}
            onClick={() => handleToDetailByBillTypes(record)}
          >
            {text}
          </Typography.Link>
        ) : (
          PLACEHOLDER
        );
      },
      batchCopy: true,
    },
    {
      title: '单据类型',
      key: 'billTypeName',
    },
    {
      title: '业务类型',
      key: 'businessName',
    },
    {
      title: '店铺',
      key: 'shopName',
    },
    {
      width: 'billNo',
      title: '内部订单号',
      key: 'resourceBillNo',
      batchCopy: true,
      render: (value: string) => {
        return value ? (
          <OrderDetails saleOrderId={value} text={value} copyable />
        ) : null;
      },
    },
    {
      width: 'billNo',
      title: '原始订单号',
      key: 'resourcePlatformBillNo',
      batchCopy: true,
      rowCopy: true,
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
      title: '关联售后订单号',
      key: 'relatedAfterOrderNo',
      render: (value: string) => {
        return value ? (
          <AfterSaleDetails saleOrderId={value} text={value} copyable />
        ) : (
          PLACEHOLDER
        );
      },
      batchCopy: true,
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
      title: '单据备注',
      key: 'remark',
    },
    {
      title: '金额',
      key: 'receivableAmount',
    },
  ];

  return { addBillSearchColumns, addBillColumns };
};
