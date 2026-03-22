import { inputNumberProps, Typography } from '@slt/base-ui';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import {
  fundMemberSelectInput,
  type MemberAccountJourListPageDTO,
} from '@slt/services';
import { enumToOptions, maxInputPrice, PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import { cx } from 'antd-style';

export enum TabsType {
  All = 'all',
  Income = 'income',
  Expenditure = 'expenditure',
}

/** 收支明细-交易类型 */
export enum FundTradeType {
  充值 = 1,
  提现 = 2,
  付款 = 3,
  收款 = 4,
  冻结 = 5,
  解冻 = 6,
  退款 = 7,
}

/** 收支明细-记账类型 */
export enum FundJourType {
  入账 = 1,
  出帐 = 2,
}

export const getColumns =
  (): BizTableColumnType<MemberAccountJourListPageDTO>[] => {
    return [
      {
        title: '交易订单号',
        key: 'outTradeNo',
      },
      {
        title: '生成流水时间',
        key: 'gmtCreate',
      },
      {
        title: '支付类型',
        key: 'tradeTypeName',
      },
      {
        title: '交易方',
        key: 'tradeUserName',
      },
      {
        title: '商品名称',
        key: 'goodsName',
      },
      {
        title: '收支金额(元)',
        key: 'amount',
        render: (_, record) => {
          const { amount } = record;
          if (isNil(amount)) {
            return PLACEHOLDER;
          }
          return (
            <Typography.Text
              className={cx({
                'text-error': amount.toString().startsWith('-'),
                'text-success': amount.toString().startsWith('+'),
              })}
            >
              {amount}
            </Typography.Text>
          );
        },
      },
      {
        title: '账户余额(元)',
        key: 'availableBalance',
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
        label: '生成流水时间',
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
        label: '支付类型',
        name: 'tradeType',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(FundTradeType),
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
      key: 'outTradeNo',
      type: 'input',
      formItemProps: {
        label: '交易订单号',
        name: 'outTradeNo',
      },
      fieldProps: {
        placeholder: '请输入',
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
