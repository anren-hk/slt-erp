import { defaultDateFormat } from '@slt/base-utils';
import {
  OperationLogModal,
  type BizTableColumnType,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  enumToOptions,
  PLACEHOLDER,
  SourceTypeEnum,
  StatementBillStatusType,
  SupplierType,
  SystemLogType,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import {
  StatementCollectionStatusType,
  StatementPaymentStatusType,
  StatementTypeEnum,
  type StatementType,
} from '../types';
import {
  ColumnWidth,
  EditOutlined,
  Flex,
  QuestionCircleOutlined,
  TableOperationGroup,
  Tag,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  type StatementListVO,
} from '@slt/services';
import {
  ADJUST_AMOUNT_TIP_TEXT,
  OTHER_PAID_TIP_TEXT,
  OTHER_PAYABLE_TIP_TEXT,
  OTHER_RECEIVABLE_TIP_TEXT,
  OTHER_RECEIVED_TIP_TEXT,
  PRODUCT_PAID_TIP_TEXT,
  PRODUCT_PAYABLE_TIP_TEXT,
  PRODUCT_RECEIVABLE_TIP_TEXT,
  PRODUCT_RECEIVED_TIP_TEXT,
  PRODUCT_TOTAL_CLIENT_TIP_TEXT,
  PRODUCT_TOTAL_SUPPLIER_TIP_TEXT,
  REMAIN_PAYABLE_TIP_TEXT,
  REMAIN_RECEIVABLE_TIP_TEXT,
  statementStatusClassMap,
  TOTAL_PAID_TIP_TEXT,
  TOTAL_PAYABLE_TIP_TEXT,
  TOTAL_RECEIVABLE_TIP_TEXT,
  TOTAL_RECEIVED_TIP_TEXT,
} from '../utils/constants';
import dayjs from 'dayjs';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useCallback, useMemo } from 'react';
import { ShareModal } from '../components/modal/ShareModal';
import { authIdsMap } from '@/constants/authIds';
import { getTagByUserType } from '@/utils/tags';
import { UploadInvoiceModal } from '../components/modal/UploadInvoiceModal';
import { transformInvoiceAttachment } from '../utils';

const { Text, Link } = Typography;

export const useStatementListColumns = (options: {
  type: StatementType;
  tableRef: React.RefObject<BizTableRef<StatementListVO>>;
}) => {
  const { type, tableRef } = options;
  const { openTab } = useOpenTab();

  const handleToStatementDetail = useCallback(
    (record: StatementListVO) => {
      if (type === StatementTypeEnum.客户) {
        openTab(routerMap.clientStatementDetail.route, {
          search: {
            statementId: record.id,
          },
        });
      } else {
        openTab(routerMap.supplierStatementDetail.route, {
          search: {
            statementId: record.id,
          },
        });
      }
    },
    [openTab, type],
  );

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type:
          type === StatementTypeEnum.客户
            ? 'clientTableSelect'
            : 'supplierTableSelect',
        key: 'merchantId',
        formItemProps: {
          label: type === StatementTypeEnum.客户 ? '客户' : '供应商',
          name: 'merchantId',
        },
        fieldProps: {
          manual: false,
          placeholder:
            type === StatementTypeEnum.客户 ? '请选择客户' : '请选择供应商',
          isInputShowTag: true,
          params:
            type === StatementTypeEnum.客户
              ? {}
              : {
                  supplierType: SupplierType.普通供应商,
                  merchantSupplierTypeList: [
                    TenantQueryNamePrintingType.普通供应商,
                    TenantQueryNamePrintingType.出版社,
                    TenantQueryNamePrintingType.印刷厂,
                  ],
                },
          selectTableProps: {
            selectField: 'key',
          },
          request:
            type === StatementTypeEnum.客户
              ? basicDistributorMerchantSelectInput
              : basicSupplierMerchantSelectInput,
        },
      },
      {
        type: 'select',
        key: 'statementStatusList',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(StatementBillStatusType),
        },
        formItemProps: {
          label: '账单状态',
          name: 'statementStatusList',
        },
      },
      {
        type: 'batchInput',
        key: 'statementNos',
        formItemProps: {
          label: '账单号',
          name: 'statementNos',
        },
        fieldProps: {
          allowClear: true,
          showConfig: false,
        },
      },
      ...(type === StatementTypeEnum.客户
        ? [
            {
              type: 'select',
              key: 'overdueStatus',
              fieldProps: {
                placeholder: '请选择是否超期未支付',
                colProps: {
                  span: 8,
                },
                options: [
                  {
                    label: '是',
                    value: 1,
                  },
                  {
                    label: '否',
                    value: 0,
                  },
                ],
              },
              formItemProps: {
                label: '超期未支付',
                name: 'overdueStatus',
              },
            },
          ]
        : []),
      {
        type: 'collection',
        fieldProps: {
          nameOptions: [
            {
              formItemProps: {
                label: '对账时间范围',
                name: 'statementTime',
              },
              fieldProps: {
                needMinDate: true,
                format: defaultDateFormat.day,
                fieldNames: {
                  start: 'statementStartTime',
                  end: 'statementEndTime',
                },
              },
              type: 'rangePicker',
            },
            ...(type === StatementTypeEnum.客户
              ? [
                  {
                    formItemProps: {
                      label: '最后还款时间',
                      name: 'repayTime',
                    },
                    type: 'rangePicker',
                    fieldProps: {
                      needMinDate: true,
                      format: defaultDateFormat.day,
                      fieldNames: {
                        start: 'repayStartTime',
                        end: 'repayEndTime',
                      },
                    },
                  },
                ]
              : []),
            {
              formItemProps: {
                label: '对账完成时间',
                name: 'finishTime',
              },
              type: 'rangePicker',
              fieldProps: {
                needMinDate: true,
                format: defaultDateFormat.day,
                fieldNames: {
                  start: 'finishStartTime',
                  end: 'finishEndTime',
                },
              },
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
        formItemProps: {
          label: '账单来源',
          name: 'statementSourceType',
        },
        key: 'statementSourceType',
        type: 'select',
        fieldProps: {
          allowClear: true,
          options: [
            {
              label: SourceTypeEnum[1],
              value: SourceTypeEnum.手工创建,
            },
            {
              label: SourceTypeEnum[2],
              value: SourceTypeEnum.协同创建,
            },
          ],
        },
      },
      {
        type: 'batchInput',
        key: 'synergyStatementNoList',
        formItemProps: {
          label: '协同对账单号',
          name: 'synergyStatementNoList',
        },
        fieldProps: {
          allowClear: true,
          showConfig: false,
        },
      },
    ],
    [type],
  );

  const columns: BizTableColumnType<StatementListVO>[] = useMemo(
    () => [
      {
        width: ColumnWidth.Action,
        title: '账单号',
        dataIndex: 'statementNo',
        key: 'statementNo',
        sort: true,
        render: (value, record) => {
          return (
            <Link
              onClick={() => handleToStatementDetail(record)}
              authId={{
                authId:
                  type === StatementTypeEnum.客户
                    ? authIdsMap.clientStatement.detail
                    : authIdsMap.supplierStatement.detail,
                authType: 'text',
              }}
            >
              {value}
            </Link>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: '协同对账单号',
        dataIndex: 'synergyStatementNo',
        key: 'synergyStatementNo',
        sort: true,
      },
      {
        title: '账单状态',
        dataIndex: 'statementStatusDesc',
        key: 'statementStatusDesc',
        sort: true,
        render: (_, record) => {
          const status = record.statementStatus;
          const text = StatementBillStatusType[status];
          if (!text) {
            return <Text>{PLACEHOLDER}</Text>;
          }

          return <Tag color={statementStatusClassMap[status]}>{text}</Tag>;
        },
      },
      {
        title: '账单来源',
        dataIndex: 'statementSourceTypeName',
        key: 'statementSourceTypeName',
        sort: true,
      },
      {
        width: ColumnWidth.Action,
        title: '对账时间范围',
        dataIndex: 'statementTimeRange',
        key: 'statementTimeRange',
        render: (_, record) => {
          const { statementStartTime, statementEndTime } = record;
          const beginDate = statementStartTime
            ? dayjs(statementStartTime).format('YYYY-MM-DD')
            : PLACEHOLDER;
          const endDate = statementEndTime
            ? dayjs(statementEndTime).format('YYYY-MM-DD')
            : PLACEHOLDER;
          return <Text>{`${beginDate} - ${endDate}`}</Text>;
        },
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '收款状态' : '付款状态',
        dataIndex: 'receiveStatusDesc',
        key: 'receiveStatusDesc',
        render: (_, record) => {
          const status = record.receiveStatus as
            | StatementCollectionStatusType
            | StatementPaymentStatusType;
          if (!status) {
            return <Text>{PLACEHOLDER}</Text>;
          }
          if (type === StatementTypeEnum.客户) {
            const text = StatementCollectionStatusType[status];
            if (!text) {
              return <Text>{PLACEHOLDER}</Text>;
            }
            return <Text>{text}</Text>;
          } else {
            const text = StatementPaymentStatusType[status];
            if (!text) {
              return <Text>{PLACEHOLDER}</Text>;
            }
            return <Text>{text}</Text>;
          }
        },
      },
      ...(type === StatementTypeEnum.客户
        ? [
            {
              width: ColumnWidth.Action,
              title: '最后还款时间',
              dataIndex: 'lastRepaymentTime',
              key: 'lastRepaymentTime',
              sort: true,
              render: (value: string, record: StatementListVO) => {
                if (!value) {
                  return <Text>{PLACEHOLDER}</Text>;
                }

                const { receiveStatus } = record;
                const targetDate = new Date(value);
                const currentDate = new Date();
                const text = dayjs(value).format(defaultDateFormat.day);

                if (
                  currentDate > targetDate &&
                  (receiveStatus as StatementCollectionStatusType) !==
                    StatementCollectionStatusType.已收款
                ) {
                  return (
                    <Text>
                      <Tag color="red">超期</Tag>
                      <Text>{text}</Text>
                    </Text>
                  );
                }
                return <Text>{text}</Text>;
              },
            },
          ]
        : []),
      {
        width: 'time',
        title: '对账完成时间',
        dataIndex: 'statementFinishTime',
        key: 'statementFinishTime',
        sort: true,
      },
      {
        width: ColumnWidth.Remark,
        title: type === StatementTypeEnum.客户 ? '客户名称' : '供应商名称',
        dataIndex: 'merchantName',
        key: 'merchantName',
        render: (value: string, record) => {
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }

          const { customerSourceType } = record;
          const TagElement = getTagByUserType({ type: customerSourceType });
          if (!TagElement) {
            return <Text>{value}</Text>;
          }
          return (
            <Flex align="center">
              {TagElement}
              <Text title={value}>{value}</Text>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Number,
        title: '单据总数',
        dataIndex: 'billsCount',
        key: 'billsCount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: '商品种类数',
        dataIndex: 'goodsSpuKindCount',
        key: 'goodsSpuKindCount',
      },
      {
        width: ColumnWidth.Number,
        title: '商品总数',
        dataIndex: 'goodsCount',
        key: 'goodsCount',
        titleRender: () => {
          return (
            <Text>
              <Text ellipsis title="商品总数">
                商品总数
              </Text>
              <Tooltip
                title={
                  type === StatementTypeEnum.客户
                    ? PRODUCT_TOTAL_CLIENT_TIP_TEXT
                    : PRODUCT_TOTAL_SUPPLIER_TIP_TEXT
                }
              >
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '商品应收' : '商品应付',
        titleRender: () => {
          const text =
            type === StatementTypeEnum.客户 ? '商品应收' : '商品应付';
          const tooltipTitle =
            type === StatementTypeEnum.客户
              ? PRODUCT_RECEIVABLE_TIP_TEXT
              : PRODUCT_PAYABLE_TIP_TEXT;
          return (
            <Text>
              <Text ellipsis title={text}>
                {text}
              </Text>
              <Tooltip title={tooltipTitle}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
        dataIndex: 'goodsPayableAmount',
        key: 'goodsPayableAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '其他应收' : '其他应付',
        titleRender: () => {
          const text =
            type === StatementTypeEnum.客户 ? '其他应收' : '其他应付';
          const tooltipTitle =
            type === StatementTypeEnum.客户
              ? OTHER_RECEIVABLE_TIP_TEXT
              : OTHER_PAYABLE_TIP_TEXT;
          return (
            <Text>
              <Text ellipsis title={text}>
                {text}
              </Text>
              <Tooltip title={tooltipTitle}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
        dataIndex: 'otherPayableAmount',
        key: 'otherPayableAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: '调账金额',
        titleRender: () => {
          return (
            <Text>
              <Text>调账金额</Text>
              <Tooltip title={ADJUST_AMOUNT_TIP_TEXT}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
        dataIndex: 'adjustAmount',
        key: 'adjustAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '合计应收' : '合计应付',
        titleRender: () => {
          const text =
            type === StatementTypeEnum.客户 ? '合计应收' : '合计应付';
          const tooltipTitle =
            type === StatementTypeEnum.客户
              ? TOTAL_RECEIVABLE_TIP_TEXT
              : TOTAL_PAYABLE_TIP_TEXT;
          return (
            <Text>
              <Text ellipsis title={text}>
                {text}
              </Text>
              <Tooltip title={tooltipTitle}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
        dataIndex: 'totalPayableAmount',
        key: 'totalPayableAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '商品已收' : '商品已付',
        titleRender: () => {
          const text =
            type === StatementTypeEnum.客户 ? '商品已收' : '商品已付';
          const tooltipTitle =
            type === StatementTypeEnum.客户
              ? PRODUCT_RECEIVED_TIP_TEXT
              : PRODUCT_PAID_TIP_TEXT;
          return (
            <Text>
              <Text ellipsis title={text}>
                {text}
              </Text>
              <Tooltip title={tooltipTitle}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#E1E0FE',
          },
        }),
        dataIndex: 'goodsReceivedAmount',
        key: 'goodsReceivedAmount',
      },
      {
        width: ColumnWidth.Number,
        title: type === StatementTypeEnum.客户 ? '其他已收' : '其他已付',
        titleRender: () => {
          const text =
            type === StatementTypeEnum.客户 ? '其他已收' : '其他已付';
          const tooltipTitle =
            type === StatementTypeEnum.客户
              ? OTHER_RECEIVED_TIP_TEXT
              : OTHER_PAID_TIP_TEXT;
          return (
            <Text>
              <Text ellipsis title={text}>
                {text}
              </Text>
              <Tooltip title={tooltipTitle}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#E1E0FE',
          },
        }),
        dataIndex: 'otherReceivedAmount',
        key: 'otherReceivedAmount',
      },
      {
        width: ColumnWidth.Remark,
        title:
          type === StatementTypeEnum.客户 ? '合计收款金额' : '合计付款金额',
        titleRender: () => {
          const text =
            type === StatementTypeEnum.客户 ? '合计收款金额' : '合计付款金额';
          const tooltipTitle =
            type === StatementTypeEnum.客户
              ? TOTAL_RECEIVED_TIP_TEXT
              : TOTAL_PAID_TIP_TEXT;
          return (
            <Text>
              <Text ellipsis title={text}>
                {text}
              </Text>
              <Tooltip title={tooltipTitle}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#E1E0FE',
          },
        }),
        dataIndex: 'totalReceivedAmount',
        key: 'totalReceivedAmount',
      },
      {
        width: ColumnWidth.Remark,
        title:
          type === StatementTypeEnum.客户 ? '剩余待收金额' : '剩余待付金额',
        titleRender: () => {
          const text =
            type === StatementTypeEnum.客户 ? '剩余待收金额' : '剩余待付金额';
          const tooltipTitle =
            type === StatementTypeEnum.客户
              ? REMAIN_RECEIVABLE_TIP_TEXT
              : REMAIN_PAYABLE_TIP_TEXT;
          return (
            <Text>
              <Text ellipsis title={text}>
                {text}
              </Text>
              <Tooltip title={tooltipTitle}>
                <QuestionCircleOutlined className="ml-xxs" />
              </Tooltip>
            </Text>
          );
        },
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#FBE9CF',
          },
        }),
        dataIndex: 'waitReceiveAmount',
        key: 'waitReceiveAmount',
      },
      {
        title: '发票/附件/备注',
        dataIndex: 'uploadList',
        key: 'uploadList',
        exportSplittedKeys: [
          { title: '发票', dataIndex: 'invoiceNo' },
          { title: '附件', dataIndex: 'attachmentUrl' },
          { title: '备注', dataIndex: 'remark' },
        ],
        render: (_, record) => {
          const { id, invoiceNo, remark, attachmentUrl } = record;
          const invoiceAttachmentList =
            transformInvoiceAttachment(attachmentUrl);
          const initialValues = {
            invoiceNo,
            remark,
            invoiceAttachmentList,
          };
          const hasData = remark || attachmentUrl;
          return (
            <Flex align="center" className="mr-xxs cursor-pointer" gap={8}>
              {hasData ? (
                <Tooltip
                  title={
                    <Flex vertical>
                      <Text ellipsis className="text-white">
                        {remark}
                      </Text>
                      <Text className="text-white">
                        <Text className="mr-xxs text-white">附件:</Text>
                        {invoiceAttachmentList.length}个
                      </Text>
                    </Flex>
                  }
                >
                  <Text ellipsis>
                    {remark ? (
                      <>
                        <Text ellipsis>{remark}</Text>
                        <br />
                      </>
                    ) : null}
                    <Text>
                      <Text className="mr-xxs">附件:</Text>
                      {invoiceAttachmentList.length}个
                    </Text>
                  </Text>
                </Tooltip>
              ) : null}
              <UploadInvoiceModal
                needIconTrigger
                customTriggerContent={
                  hasData ? (
                    <EditOutlined className="text-primary" />
                  ) : undefined
                }
                type={type}
                selectedId={id}
                initialValues={initialValues}
                cb={() => {
                  tableRef?.current?.reload();
                }}
              />
            </Flex>
          );
        },
      },
      {
        title: '创建人',
        dataIndex: 'createUserName',
        key: 'createUserName',
        sort: true,
      },
      {
        width: 'time',
        title: '创建时间',
        dataIndex: 'gmtCreate',
        key: 'gmtCreate',
        sort: true,
      },
      {
        title: '修改人',
        dataIndex: 'modifiedUserName',
        key: 'modifiedUserName',
        sort: true,
      },
      {
        width: 'time',
        title: '修改时间',
        dataIndex: 'gmtModified',
        key: 'gmtModified',
        sort: true,
      },
      {
        width: 'action',
        title: '操作',
        key: 'operation',
        fixed: 'right',
        needExport: false,
        render: (_, record) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <Link onClick={() => handleToStatementDetail(record)}>
                      详情
                    </Link>
                  ),
                  key: 'detail',
                  show: true,
                  authId:
                    type === StatementTypeEnum.客户
                      ? authIdsMap.clientStatement.detail
                      : authIdsMap.supplierStatement.detail,
                },
                {
                  label: <ShareModal id={record.id} type={type} />,
                  key: 'share',
                  show: true,
                  authId:
                    type === StatementTypeEnum.客户
                      ? authIdsMap.clientStatement.share
                      : authIdsMap.supplierStatement.share,
                },
                {
                  label: (
                    <OperationLogModal
                      operateModule={
                        type === StatementTypeEnum.客户
                          ? routerMap.clientStatement.name
                          : routerMap.supplierStatement.name
                      }
                      searchSource={SystemLogType.ERP}
                      id={record.id}
                      tableId="1736304199"
                    />
                  ),
                  key: 'log',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ],
    [type, handleToStatementDetail, tableRef],
  );

  return {
    searchColumns,
    columns,
  } as const;
};
