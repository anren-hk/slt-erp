import { ShopType } from '@/components/biz';
import { ColumnWidth, Typography, type TableColumnType } from '@slt/base-ui';
import {
  defaultDateFormat,
  enumTransformArray,
  formatDateAndTime,
  type CommonRecord,
} from '@slt/base-utils';
import { type QueryFormListItem } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicWarehouseSelectInput,
  cloudWarehouseDockingOwnerSelectInput,
  tmsUserLogisticsSearchInputMore,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { OrderBillBusinessTypeMap } from '../afterSaleOrderManagement/constants';
import { OrderDetails } from '../orderDetails/OrderDetails';
import { EditableSettlementFreight } from './components/editableSettlementFreight/EditableSettlementFreight';
import { EditableSettlementWeight } from './components/editableSettlementWeight/EditableSettlementWeight';
import {
  LogisticsReconciliationSearchTimeType,
  LogisticsReconciliationSettleStatus,
  logisticsReconciliationTimeOptions,
} from './data';

import dayjs from 'dayjs';

export const getColumns = ({
  onReload,
  toExpenseSheetDetail,
}: {
  onReload: () => void;
  toExpenseSheetDetail: (record: CommonRecord) => void;
}) => {
  const columns: TableColumnType<CommonRecord>[] = [
    { title: '结算状态', key: 'settleStatusValue' },
    { title: '发货仓', key: 'warehouseName' },
    {
      width: 'remark',
      title: '货主',
      dataIndex: 'ownerWarehouseName',
      key: 'ownerWarehouseName',
    },
    { title: '物流公司', key: 'logisticsName' },
    { title: '物流单号', key: 'logisticsNo' },
    { width: 'time', title: '发货时间', key: 'deliveryTime' },
    { title: '店铺', key: 'shopName' },
    { title: '分销商', key: 'distributorName' },
    {
      width: 'billNo',
      title: '内部订单号',
      key: 'id',
      render: (text) => {
        return text ? (
          <OrderDetails saleOrderId={text} text={text} copyable />
        ) : (
          PLACEHOLDER
        );
      },
    },
    { title: '线上交易单号', key: 'extOriginalId' },
    { title: '付款时间', key: 'payTime', width: ColumnWidth.Time },
    { title: '省', key: 'province' },
    { title: '市', key: 'city' },
    { title: '区', key: 'area' },
    { title: '商品件数', key: 'goodsPackageNum' },
    { title: '预估重量', key: 'totalWeight' },
    { title: '称重重量', key: 'weighWeight' },
    { title: '导入重量', key: 'importWeight' },
    {
      title: '结算重量',
      key: 'settleWeight',
      render: (_, record) => (
        <EditableSettlementWeight record={record} onReload={onReload} />
      ),
    },
    { title: '预估运费', key: 'expectPostAmount' },
    { title: '称重运费', key: 'weighPostAmount' },

    { title: '导入运费', key: 'importPostAmount' },
    {
      title: '结算运费',
      key: 'settlePostAmount',
      render: (_, record) => (
        <EditableSettlementFreight record={record} onReload={onReload} />
      ),
    },
    { width: 'time', title: '账单导入时间', key: 'importTime' },
    { width: 'time', title: '结算时间', key: 'settleTime' },
    {
      width: 'billNo',
      title: '费用单号',
      key: 'incomeBillNo',
      render: (text, record) => {
        return text ? (
          <Typography.Link onClick={() => toExpenseSheetDetail(record)}>
            {text}
          </Typography.Link>
        ) : (
          PLACEHOLDER
        );
      },
    },
  ];
  return columns;
};

export const getSearchColumns = ({
  timeFormItemName,
}: {
  timeFormItemName: LogisticsReconciliationSearchTimeType;
}) => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'select',
      formItemProps: {
        label: '日期类型',
        name: 'timeType',
        initialValue: LogisticsReconciliationSearchTimeType.发货时间,
      },
      fieldProps: {
        placeholder: '',
        allowClear: false,
        options: logisticsReconciliationTimeOptions,
      },
    },
    {
      type: 'rangePicker',
      formItemProps: {
        label: '日期范围',
        name: timeFormItemName,
        initialValue: [
          dayjs().subtract(1, 'M').startOf('M'),
          dayjs().subtract(1, 'M').endOf('M'),
        ],
      },
      fieldProps: {
        placeholder: '请选择',
        showTime: {
          defaultValue: [
            dayjs('00:00:00', 'HH:mm:ss'),
            dayjs('23:59:59', 'HH:mm:ss'),
          ],
        },
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '物流单号',
        name: 'logisticsNoList',
      },
      fieldProps: {
        placeholder: '请输入',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'logisticsCompanySelect',
      formItemProps: { label: '物流公司', name: 'logisticsIdList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        fieldNames: { label: 'label', value: 'value' },
        request: tmsUserLogisticsSearchInputMore,
      },
    },
    {
      type: 'clientTableSelect',
      formItemProps: { label: '分销商', name: 'distributorIdList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
      },
    },
    {
      key: 'shopIdList',
      type: 'shopTableSelect',
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择店铺',
        params: {
          typeList: [ShopType.OnlineShop, ShopType.OfflineShop, 4], // 排除面单店铺
        },
      },
      formItemProps: { label: '店铺', name: 'shopIdList' },
    },
    {
      type: 'select',
      formItemProps: { label: '业务类型', name: 'businessTypeList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: [
          {
            label: '普通订单',
            value: OrderBillBusinessTypeMap['普通订单'] + '',
          },
          {
            label: '换货订单',
            value: OrderBillBusinessTypeMap['换货订单'] + '',
          },
          {
            label: '补发订单',
            value: OrderBillBusinessTypeMap['补发订单'] + '',
          },
          {
            label: '线下订单',
            value: OrderBillBusinessTypeMap['线下订单'] + '',
          },
          {
            label: '普通订单，供销订单',
            value: OrderBillBusinessTypeMap['普通订单，供销订单'] + '',
          },
          {
            label: '换货订单，供销订单',
            value: OrderBillBusinessTypeMap['换货订单，供销订单'] + '',
          },
          {
            label: '补发订单，供销订单',
            value: OrderBillBusinessTypeMap['补发订单，供销订单'] + '',
          },
          {
            label: '线下订单，供销订单',
            value: OrderBillBusinessTypeMap['线下订单，供销订单'] + '',
          },
        ],
      },
    },
    {
      type: 'input',
      formItemProps: { label: '省', name: 'provinceLike' },
      fieldProps: { placeholder: '请输入' },
    },
    {
      type: 'input',
      formItemProps: { label: '市', name: 'cityLike' },
      fieldProps: { placeholder: '请输入' },
    },
    {
      type: 'input',
      formItemProps: { label: '区', name: 'areaLike' },
      fieldProps: { placeholder: '请输入' },
    },
    {
      type: 'select',
      formItemProps: { label: '结算状态', name: 'settleStatus' },
      fieldProps: {
        placeholder: '请选择',
        options: enumTransformArray(LogisticsReconciliationSettleStatus),
      },
    },
    {
      type: 'warehouseTableSelect',
      formItemProps: { label: '仓库', name: 'warehouseIdList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
      },
    },
    {
      type: 'apiSelect',
      formItemProps: {
        label: '货主',
        name: 'ownerWarehouseDockingIdList',
      },
      fieldProps: {
        request: cloudWarehouseDockingOwnerSelectInput,
        mode: 'multiple',
      },
    },
  ];
  return searchColumns;
};

export const formatSearchTimeParams = (
  timeName: LogisticsReconciliationSearchTimeType,
  values: CommonRecord,
) => {
  const { timeType, [timeName]: times, start, end, ...rest } = values;
  const [startTime, endTime] = times || [];

  return {
    ...rest,
    [`${timeName}Start`]: startTime ? formatDateAndTime(startTime) : '',
    [`${timeName}End`]: endTime ? formatDateAndTime(endTime) : '',
  };
};
