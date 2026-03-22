import {
  Condition,
  Flex,
  GoodsImage,
  SysTooltip,
  TableOperationGroup,
  Tag,
  Typography,
} from '@slt/base-ui';
import {
  OperationLogModal,
  type BizTableColumnType,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  BooleanNumberEnum,
  enumToOptions,
  PLACEHOLDER,
  SystemLogType,
} from '@slt/utils';
import { PlatformOrderDetailModal } from './components/platformOrderDetailModal/PlatformOrderDetailModal';
import { BillDetailModal } from './components/billDetailModal/BillDetailModal';
import { routerMap } from '@/router/routerMap';
import { authIdsMap } from '@/constants/authIds';
import { isNil } from 'lodash-es';
import {
  MultiperiodEnum,
  StatementSourceTypeEnum,
  StatementStatusEnum,
  StatementTypeEnum,
  TradeStatusEnum,
  WriteOffStatusEnum,
  WriteOffTypeEnum,
} from './data';
import type { PlatformStatementPageDataDTO } from '@slt/services';

export const reconciliationStatusMap = {
  [StatementStatusEnum.未对账]: {
    color: 'blue',
    text: '未对账',
  },
  [StatementStatusEnum.已对账]: {
    color: 'green',
    text: '已对账',
  },
  [StatementStatusEnum.对账有差异]: {
    color: 'red',
    text: '对账有差异',
  },
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      key: 'shopIdList',
      type: 'shopSelect',
      formItemProps: {
        name: 'shopIdList',
        label: '店铺',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        maxTagCount: 'responsive',
      },
    },
    {
      type: 'collection',
      fieldProps: {
        isRetainLastValue: true,
        nameOptions: [
          {
            type: 'rangePicker',
            formItemProps: {
              label: '交易完成时间',
              name: 'completeTime',
            },
            fieldProps: {
              needMinDate: true,
              fieldNames: {
                start: 'completeTimeStart',
                end: 'completeTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'rangePicker',
            formItemProps: {
              label: '下单时间',
              name: 'platOrderCreateTime',
            },
            fieldProps: {
              needMinDate: true,
              fieldNames: {
                start: 'platOrderCreateTimeStart',
                end: 'platOrderCreateTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'rangePicker',
            formItemProps: {
              label: '发货时间',
              name: 'deliveryTime',
            },
            fieldProps: {
              needMinDate: true,
              fieldNames: {
                start: 'deliveryTimeStart',
                end: 'deliveryTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'rangePicker',
            formItemProps: {
              label: '付款时间',
              name: 'payTime',
            },
            fieldProps: {
              needMinDate: true,
              fieldNames: {
                start: 'payTimeStart',
                end: 'payTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'rangePicker',
            formItemProps: {
              label: '创建时间',
              name: 'createTime',
            },
            fieldProps: {
              needMinDate: true,
              fieldNames: {
                start: 'createTimeStart',
                end: 'createTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
        ],
      },
    },
    {
      key: 'tradeStatusList',
      type: 'select',
      formItemProps: {
        name: 'tradeStatusList',
        label: '线上交易状态',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        options: [
          { label: '已发货', value: TradeStatusEnum.已发货 },
          { label: '交易完成', value: TradeStatusEnum.交易完成 },
        ],
      },
    },
    {
      key: 'statementStatusList',
      type: 'select',
      formItemProps: {
        name: 'statementStatusList',
        label: '对账状态',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        options: enumToOptions(StatementStatusEnum),
      },
    },
    {
      key: 'writeOffStatus',
      type: 'select',
      formItemProps: {
        name: 'writeOffStatus',
        label: '核销状态',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(WriteOffStatusEnum, [
          WriteOffStatusEnum.核销失败,
        ]),
      },
    },
    {
      key: 'statementType',
      type: 'select',
      formItemProps: {
        name: 'statementType',
        label: '类型',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(StatementTypeEnum),
      },
    },
    {
      key: 'sourceExtOriginalIdList',
      type: 'batchInput',
      formItemProps: {
        label: '原始订单号',
        name: 'sourceExtOriginalIdList',
      },
      fieldProps: {
        placeholder: '请输入',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      key: 'billTime',
      type: 'rangePicker',
      formItemProps: {
        name: 'billTime',
        label: '账单时间',
      },
      fieldProps: {
        placeholder: '请选择',
        needMinDate: true,
        fieldNames: {
          start: 'billTimeStart',
          end: 'billTimeEnd',
        },
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
      },
    },
    {
      key: 'multiperiod',
      type: 'select',
      formItemProps: {
        name: 'multiperiod',
        label: '是否多期账单',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(MultiperiodEnum),
      },
    },
    {
      key: 'remark',
      type: 'input',
      formItemProps: {
        name: 'remark',
        label: '备注',
      },
      fieldProps: {
        placeholder: '请输入',
      },
    },
  ];
};

export const getColumns = ({
  handleReconciliation,
  handleFulfillment,
}: {
  handleReconciliation: (ids: string[]) => void;
  handleFulfillment: (ids: string[]) => void;
}): BizTableColumnType<PlatformStatementPageDataDTO>[] => {
  return [
    {
      key: 'statementType',
      title: '类型',
      render: (value) => StatementTypeEnum[value],
    },
    {
      key: 'extOriginalId',
      title: '原始订单号/售后单号',
      width: 140,
      batchCopy: true,
      rowCopy: true,
    },
    {
      key: 'tradeStatusDesc',
      title: '线上交易状态',
    },
    {
      key: 'shopName',
      title: '店铺名称',
      render: (_, record) => {
        const { shopLogoUrl = '', shopName = '' } = record;
        return (
          <Flex align="center">
            <GoodsImage size="small" src={shopLogoUrl} />
            <span className="ml-xxs">{shopName}</span>
          </Flex>
        );
      },
    },
    {
      key: 'amount',
      title: '订单/售后金额',
      width: 120,
      tooltips: {
        title: (
          <Flex vertical>
            <Typography.Text className="text-white">
              线上交易状态=交易完成时，订单金额取系统的商家实收；售后金额取系统的退款金额（应退金额）
            </Typography.Text>
            <Typography.Text className="text-white">
              线上交易状态=已发货时，订单金额取系统的商家实收-关联的售后单的系统的退款金额（应退金额）
            </Typography.Text>
          </Flex>
        ),
      },
      render: (_, record) => {
        const { amount } = record;
        if (isNil(amount)) {
          return PLACEHOLDER;
        }
        return <PlatformOrderDetailModal record={record} />;
      },
    },
    {
      key: 'statementStatus',
      title: '对账状态',
      titleRender: () => (
        <SysTooltip
          title={
            <Flex vertical>
              <Typography.Text className="text-white">
                1、已对账：订单/售后金额=账单金额
              </Typography.Text>
              <Typography.Text className="text-white">
                2、对账有差异：订单/售后金额≠账单金额
              </Typography.Text>
              <Typography.Text className="text-white">
                3、未对账：原始订单号在平台原始账单未匹配到账单流水，未匹配到的原因有几种：
              </Typography.Text>
              <Flex vertical className="pl-sm">
                <Typography.Text className="text-white">
                  A.平台未打款
                </Typography.Text>
                <Typography.Text className="text-white">
                  B.平台打款但系统没有在【平台原始账单】下载账单流水
                </Typography.Text>
                <Typography.Text className="text-white">
                  C.平台打款也已下载账单但账单没有在【平台原始账单】归集到对应的账单项目上
                </Typography.Text>
              </Flex>
            </Flex>
          }
        >
          对账状态
        </SysTooltip>
      ),
      render: (value) => {
        const item = reconciliationStatusMap[value as StatementStatusEnum];
        if (!item) {
          return PLACEHOLDER;
        }

        return <Tag color={item?.color}>{item?.text}</Tag>;
      },
    },
    {
      key: 'statementSourceType',
      title: '对账方式',
      render: (value) => StatementSourceTypeEnum[value],
    },
    {
      key: 'billTime',
      title: '账单时间',
      tooltips: '如果是多期账单，账单时间取多个账单流水中的最晚时间',
      render: (_, record) => {
        const { multiperiod, billTime } = record;
        if (!billTime) {
          return PLACEHOLDER;
        }

        return (
          <Flex align="center">
            <Condition visible={multiperiod === MultiperiodEnum.是}>
              <Tag color="blue">多期</Tag>
            </Condition>
            <Typography.Text>{billTime}</Typography.Text>
          </Flex>
        );
      },
    },
    {
      key: 'billAmount',
      title: '账单金额',
      tooltips: {
        title: (
          <Flex vertical>
            <Typography.Text className="text-white">
              类型=销售，以原始订单号为准，去匹配平台原始账单的线上单号，匹配上账单金额取【对账规则设置】里面该平台下设置的账单项目的金额合计
            </Typography.Text>
            <Typography.Text className="text-white">
              类型=售后，以售后单关联的原始订单号为准，去匹配平台原始账单的线上单号，匹配上账单金额取【对账规则设置】里面该平台下设置的账单项目的金额合计
            </Typography.Text>
          </Flex>
        ),
      },
      render: (_, record) => {
        const { billAmount } = record;
        if (isNil(billAmount)) {
          return PLACEHOLDER;
        }
        return <BillDetailModal record={record} />;
      },
    },
    {
      key: 'amountDifference',
      title: '金额差异',
    },
    {
      key: 'writeOffTime',
      title: '核销时间',
    },
    {
      key: 'financeBillNo',
      title: '核销单号',
    },
    {
      key: 'writeOffAmount',
      title: '核销金额',
    },
    {
      key: 'writeOffStatus',
      title: '核销状态',
      tooltips: {
        title: (
          <Flex vertical>
            <Typography.Text className="text-white">
              生成收款单成功，则为已核销
            </Typography.Text>
            <Typography.Text className="text-white">
              未关联生成收款单，则为未核销
            </Typography.Text>
            <Typography.Text className="text-white">
              核销的时候找不到订单/售后单对应生成的销售出库单/销售退货单，则为核销失败；需要去订单处理或售后处理生成相应的销售出库单及销售退货单后再核销
            </Typography.Text>
          </Flex>
        ),
      },
      render: (value) => {
        const isWrittenOff = value === WriteOffStatusEnum.已核销;
        return (
          <Tag color={isWrittenOff ? 'green' : 'red'}>
            {isWrittenOff ? '已核销' : '未核销'}
          </Tag>
        );
      },
    },
    {
      key: 'writeOffType',
      title: '核销方式',
      render: (value) => WriteOffTypeEnum[value],
    },
    {
      key: 'remark',
      title: '备注',
    },
    {
      key: 'action',
      title: '操作',
      width: 180,
      fixed: 'right',
      render: (_, record) => {
        const { id, billAmount, statementStatus, writeOffStatus } = record;
        const isStatemented = statementStatus === StatementStatusEnum.已对账;

        /** 手工对账: 已关联账单 & (未对账 || 对账有差异) */
        const showReconciliation =
          !isNil(billAmount) &&
          [StatementStatusEnum.未对账, StatementStatusEnum.对账有差异].includes(
            statementStatus as StatementStatusEnum,
          );

        /** 手工核销: 已关联账单 & 已对账 & (未核销 || 核销失败) */
        const showFulfillment =
          !isNil(billAmount) &&
          isStatemented &&
          [WriteOffStatusEnum.未核销, WriteOffStatusEnum.核销失败].includes(
            writeOffStatus as WriteOffStatusEnum,
          );
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => handleReconciliation([id])}>
                    手工对账
                  </Typography.Link>
                ),
                key: 'reconciliation',
                authId: authIdsMap.platformOrderSettlement.reconciliation,
                show: showReconciliation,
              },
              {
                label: (
                  <Typography.Link onClick={() => handleFulfillment([id])}>
                    手工核销
                  </Typography.Link>
                ),
                key: 'settlement',
                authId: authIdsMap.platformOrderSettlement.fulfillment,
                show: showFulfillment,
              },
              {
                label: (
                  <OperationLogModal
                    tableId="1765348059637"
                    id={id}
                    searchSource={SystemLogType.ERP}
                    operateModule={routerMap.platformOrderSettlement.name}
                  />
                ),
                key: 'log',
                authId: authIdsMap.platformOrderSettlement.log,
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};
