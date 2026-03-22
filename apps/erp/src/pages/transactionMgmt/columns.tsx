import { Condition, Flex, inputNumberProps, Typography } from '@slt/base-ui';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import {
  fundMemberSelectInput,
  type PayTradeOrderListPageDTO,
} from '@slt/services';
import { enumToOptions, maxInputPrice, PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import { cx } from 'antd-style';

/** 交易管理-交易类型 */
export enum FundTransactionType {
  代发现结 = 1,
  账期结算 = 2,
  售后赔付 = 3,
  放款 = 4,
  还款 = 5,
  充值 = 100,
  提现 = 101,
  订单退款 = 102,
  付款 = 103,
}

/** 交易管理-交易状态 */
export enum FundTransactionStatus {
  待付款 = 1,
  交易完成 = 2,
  充值成功 = 3,
  充值处理中 = 4,
  充值失败 = 5,
  银行处理中 = 6,
  提现成功 = 7,
  提现失败 = 8,
  待结算 = 9,
  交易关闭 = 10,
  已退款 = 11,
  退款处理中 = 12,
  退款失败 = 13,
  部分结算 = 14,
  支付处理中 = 15,
  部分退款 = 16,
}

export const getColumns =
  (): BizTableColumnType<PayTradeOrderListPageDTO>[] => {
    return [
      {
        title: '交易订单号',
        key: 'tradeOrderNo',
      },
      {
        title: '交易时间',
        key: 'gmtCreate',
      },
      {
        title: '交易类型',
        key: 'tradeTypeName',
      },
      {
        title: '交易状态',
        key: 'tradeStatusName',
      },
      {
        title: '商品名称',
        key: 'goodsName',
      },
      {
        title: '收支金额(元)',
        key: 'amount',
        render: (_, record) => {
          const { amount, actualRefundAmount, actualChargeAmount } = record;
          if (isNil(amount)) {
            return PLACEHOLDER;
          }

          return (
            <Flex vertical className="leading-[22px]">
              <Typography.Text
                className={cx({
                  'text-error': amount.toString().startsWith('-'),
                  'text-success': amount.toString().startsWith('+'),
                })}
              >
                {amount}
              </Typography.Text>
              <Condition visible={!!actualChargeAmount}>
                <Typography.Text type="secondary">
                  含服务费：{actualChargeAmount}
                </Typography.Text>
              </Condition>
              <Condition visible={!!actualRefundAmount}>
                <Typography.Text type="secondary">
                  退款：{actualRefundAmount}
                </Typography.Text>
              </Condition>
            </Flex>
          );
        },
      },

      {
        title: '交易方',
        key: 'tradeUserName',
      },
      {
        title: '备注',
        key: 'remark',
      },
    ];
  };

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      key: 'createTime',
      type: 'rangePicker',
      formItemProps: {
        label: '生成交易时间',
        name: 'createTime',
      },
      fieldProps: {
        needMinDate: true,
        allowClear: true,
        showTime: true,
        fieldNames: {
          start: 'createStartTime',
          end: 'createEndTime',
        },
      },
    },
    {
      key: 'tradeType',
      type: 'select',
      formItemProps: {
        label: '交易类型',
        name: 'tradeType',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(FundTransactionType),
      },
    },
    {
      key: 'tradeStatus',
      type: 'select',
      formItemProps: {
        label: '交易状态',
        name: 'tradeStatus',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(FundTransactionStatus),
      },
    },
    {
      key: 'fundFlow',
      type: 'select',
      formItemProps: {
        label: '资金流向',
        name: 'fundFlow',
      },
      fieldProps: {
        placeholder: '请选择',
        options: [
          { label: '收入', value: 1 },
          { label: '支出', value: 2 },
        ],
      },
    },
    {
      key: 'amountRange',
      type: 'rangeInputNumber',
      formItemProps: {
        label: '收支金额',
        name: 'amountRange',
      },
      fieldProps: {
        fieldNames: {
          start: 'amountStart',
          end: 'amountEnd',
        },
        min: 0,
        max: maxInputPrice,
        ...inputNumberProps.price,
      },
    },
    {
      key: 'tradeUserIds',
      type: 'apiSelect',
      formItemProps: {
        label: '交易方',
        name: 'tradeUserIds',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        fieldNames: { label: 'key', value: 'value' },
        request: fundMemberSelectInput,
      },
    },
    {
      key: 'remark',
      type: 'input',
      formItemProps: {
        label: '备注',
        name: 'remark',
      },
      fieldProps: {
        placeholder: '请输入',
      },
    },
  ];
};
