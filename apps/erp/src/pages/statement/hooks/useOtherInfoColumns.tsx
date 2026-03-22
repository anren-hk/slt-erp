import { OrderDetails as AfterSaleOrderDetail } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import {
  getBusinessDataByBillData,
  getSourceDataByBillData,
} from '@/utils/bill';
import {
  ColumnWidth,
  Flex,
  QuestionCircleOutlined,
  Space,
  Tag,
  Tooltip,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  anonStatementQueryTag,
  statementQueryTag,
  type OtherReceivableVO,
} from '@slt/services';
import {
  BillBusinessType,
  enumToOptions,
  PLACEHOLDER,
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import { useMemo } from 'react';
import {
  StatementCollectionStatusType,
  StatementInfoTypeEnum,
  StatementPaymentStatusType,
  StatementTypeEnum,
  type StatementInfoType,
  type StatementType,
} from '../types';
import {
  OTHER_PAID_COLUMN_TIP,
  OTHER_RECEIVED_COLUMN_TIP,
} from '../utils/constants';
import { formatStatementTags } from '../utils/formatData';

const { Link, Text } = Typography;

type UseOtherInfoColumnsOptions = {
  billId: string;
  type: StatementType;
  businessTypes: CommonSelectEnumString[];
  sourceTypes: CommonSelectEnumString[];
  setSourceTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
  setBusinessTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
  billTypeOptions?: BillTypeDataValue[];
  handleToBillDetail: (record: OtherReceivableVO) => void;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
  handleToBillList: (receiveBillNo: string, billNo?: string) => void;
};

export const useOtherInfoColumns = (options: UseOtherInfoColumnsOptions) => {
  const {
    billId,
    type,
    businessTypes,
    sourceTypes,
    setBusinessTypes,
    setSourceTypes,
    billTypeOptions,
    handleToBillDetail,
    infoType,
    handleToBillList,
  } = options;

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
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
              formItemProps: {
                label: '原始订单号',
                name: 'resourcePlatformBillNoList',
              },
              fieldProps: {
                allowClear: true,
                showConfig: false,
              },
              type: 'batchInput',
            },
            {
              formItemProps: {
                label: '内部订单号',
                name: 'resourceBillNoList',
              },
              fieldProps: {
                allowClear: true,
                showConfig: false,
              },
              type: 'batchInput',
            },
            {
              formItemProps: {
                label: '线上交易单号',
                name: 'resourceOnlineBillNoList',
              },
              fieldProps: {
                allowClear: true,
                showConfig: false,
              },
              type: 'batchInput',
            },
          ],
        },
      },
      {
        type: 'select',
        key: 'receiveStatusList',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(
            type === StatementTypeEnum.客户
              ? StatementCollectionStatusType
              : StatementPaymentStatusType,
          ),
        },
        formItemProps: {
          label: type === StatementTypeEnum.客户 ? '收款状态' : '付款状态',
          name: 'receiveStatusList',
        },
      },
      {
        type: 'select',
        key: 'billTypeList',
        formItemProps: {
          label: '单据类型',
          name: 'billTypeList',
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
              'businessTypes',
              type === StatementTypeEnum.客户
                ? [
                    {
                      label: '调账单',
                      value: [BillBusinessType.应收调账],
                    },
                  ]
                : [
                    {
                      label: '调账单',
                      value: [BillBusinessType.应付调账],
                    },
                  ],
            );

            const sourceTypes = getSourceDataByBillData(
              keys,
              billTypeOptions,
              'sourceTypes',
            );

            setBusinessTypes(businessTypes);
            setSourceTypes(sourceTypes);
          },
        },
      },
      {
        type: 'select',
        key: 'businessTypeList',
        formItemProps: {
          label: '业务类型',
          name: 'businessTypeList',
        },
        fieldProps: {
          placeholder: '请先选择单据类型',
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: businessTypes,
        },
      },
      {
        key: 'sourceTypes',
        type: 'select',
        formItemProps: { label: '单据来源', name: 'sourceTypes' },
        fieldProps: {
          placeholder: '请先选择单据类型',
          options: sourceTypes,
        },
      },
      {
        type: 'apiSelect',
        formItemProps: {
          label: '对账标签',
          name: 'includeTagList',
        },
        fieldProps: {
          mode: 'multiple',
          request:
            infoType === StatementInfoTypeEnum.详情
              ? statementQueryTag
              : anonStatementQueryTag,
          params:
            infoType === StatementInfoTypeEnum.详情
              ? undefined
              : {
                  statementId: billId,
                },
          transformData: formatStatementTags,
          fieldNames: { label: 'tagName', value: 'tagName' },
          allowClear: true,
          searchKey: 'tagName',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '单据备注',
          name: 'remark',
        },
      },
    ],
    [
      billId,
      infoType,
      setBusinessTypes,
      billTypeOptions,
      businessTypes,
      sourceTypes,
      setSourceTypes,
      type,
    ],
  );

  const columns: TableColumnType<OtherReceivableVO>[] = useMemo(
    () => [
      {
        width: ColumnWidth.Time,
        title: '对账标签',
        key: 'statementTag',
        dataIndex: 'statementTag',
        render: (value: string, record) => {
          const { synergyExceptionStatus } = record;
          if (!value && !synergyExceptionStatus) {
            return <Text>{PLACEHOLDER}</Text>;
          }

          const AbnormalTag =
            synergyExceptionStatus === 1 ? <Tag color="red">差异</Tag> : null;

          const tags = value ? value.split(',') : [];
          return (
            <Space wrap>
              {tags?.map((item) => {
                return <Tag key={item}>{item}</Tag>;
              })}
              {AbnormalTag}
            </Space>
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
        width: ColumnWidth.Action,
        title: '单据编号',
        dataIndex: 'billNo',
        key: 'billNo',
        sort: true,
        render: (value: string, record) => {
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }
          if (infoType === StatementInfoTypeEnum.分享) {
            return <Text>{value}</Text>;
          }
          return (
            <Link onClick={() => handleToBillDetail(record)} copyable>
              {value}
            </Link>
          );
        },
        batchCopy: infoType === StatementInfoTypeEnum.详情 ? true : false,
      },
      {
        width: ColumnWidth.Common,
        title: '单据类型',
        dataIndex: 'billTypeName',
        key: 'billTypeName',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '业务类型',
        dataIndex: 'businessName',
        key: 'businessName',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '店铺',
        dataIndex: 'shopName',
        key: 'shopName',
      },
      {
        width: ColumnWidth.Action,
        title: '线上交易单号',
        dataIndex: 'resourceOnlineBillNo',
        key: 'resourceOnlineBillNo',
        batchCopy: infoType === StatementInfoTypeEnum.详情 ? true : false,
        rowCopy: infoType === StatementInfoTypeEnum.详情 ? true : false,
      },
      {
        width: ColumnWidth.Action,
        title: '内部订单号',
        dataIndex: 'resourceBillNo',
        key: 'resourceBillNo',
        render: (value: string) => {
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }
          if (infoType === StatementInfoTypeEnum.分享) {
            return <Text>{value}</Text>;
          }
          return <OrderDetails saleOrderId={value} text={value} copyable />;
        },
        batchCopy: infoType === StatementInfoTypeEnum.详情 ? true : false,
      },
      {
        width: ColumnWidth.Action,
        title: '原始订单号',
        dataIndex: 'resourcePlatformBillNo',
        key: 'resourcePlatformBillNo',
        batchCopy: infoType === StatementInfoTypeEnum.详情 ? true : false,
        rowCopy: infoType === StatementInfoTypeEnum.详情 ? true : false,
      },
      {
        width: ColumnWidth.Common,
        title: '订单来源',
        dataIndex: 'srcChannelDesc',
        key: 'srcChannelDesc',
      },
      {
        width: ColumnWidth.Action,
        title: '关联售后订单号',
        dataIndex: 'relatedAfterOrderNo',
        key: 'relatedAfterOrderNo',
        render: (value: string) => {
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }
          if (infoType === StatementInfoTypeEnum.分享) {
            return <Text>{value}</Text>;
          }
          return (
            <AfterSaleOrderDetail saleOrderId={value} text={value} copyable />
          );
        },
        batchCopy: infoType === StatementInfoTypeEnum.详情 ? true : false,
      },
      {
        width: ColumnWidth.Remark,
        title: '单据备注',
        dataIndex: 'remark',
        key: 'remark',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '单据来源',
        dataIndex: 'sourceTypeDesc',
        key: 'sourceTypeDesc',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '应收金额' : '应付金额',
        dataIndex: 'receivableAmount',
        key: 'receivableAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '已收金额' : '已付金额',
        dataIndex: 'receivedAmount',
        key: 'receivedAmount',
        sort: true,
        titleRender: (text) => {
          return (
            <Flex align="center">
              <Text className="mr-xs">{text}</Text>
              <Tooltip
                title={
                  type === StatementTypeEnum.客户
                    ? OTHER_RECEIVED_COLUMN_TIP
                    : OTHER_PAID_COLUMN_TIP
                }
              >
                <QuestionCircleOutlined />
              </Tooltip>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: type === StatementTypeEnum.客户 ? '收款单号' : '付款单号',
        dataIndex: 'receiveBillNo',
        key: 'receiveBillNo',
        render: (value: string, record) => {
          const { billNo } = record;
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }

          const billNos = value.split(',');
          return billNos.map((receiveBillNo, index) => {
            if (infoType === StatementInfoTypeEnum.分享) {
              return (
                <Text key={index}>
                  <Text>{receiveBillNo}</Text>
                  {index !== billNos.length - 1 ? <Text>；</Text> : null}
                </Text>
              );
            }
            return (
              <Link key={index}>
                <Link onClick={() => handleToBillList(receiveBillNo, billNo)}>
                  {receiveBillNo}
                </Link>
                {index !== billNos.length - 1 ? <Text>；</Text> : null}
              </Link>
            );
          });
        },
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '收款状态' : '付款状态',
        dataIndex: 'receiveStatusDesc',
        key: 'receiveStatusDesc',
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '待收金额' : '待付金额',
        dataIndex: 'arrearsAmount',
        key: 'arrearsAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '业务员',
        dataIndex: 'salesManName',
        key: 'salesManName',
      },
      {
        width: ColumnWidth.Common,
        title: '部门',
        dataIndex: 'departmentName',
        key: 'departmentName',
      },
    ],
    [type, handleToBillDetail, infoType, handleToBillList],
  );
  return {
    searchColumns,
    columns,
  } as const;
};
