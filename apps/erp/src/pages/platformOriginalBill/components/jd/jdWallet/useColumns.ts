import {
  Direction,
  platformBillSubType,
  PlatformBillType,
} from '@/pages/platformOriginalBill/constants';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicQueryShopList,
  type StockPlatformBillJdWalletSearchDTO,
} from '@slt/services';
import { enumToOptions, PlatformTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useCommonColumns } from '../../useCommonColumns';

export const useColumns = () => {
  const {
    commonSearchColumns,
    commonFirstFiveColumns,
    commonProjectBillColumns,
    commonBeforeSearchData,
  } = useCommonColumns<StockPlatformBillJdWalletSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.京东账单,
            platformBillSubType: platformBillSubType.京东钱包,
            platformType: PlatformTypeEnum.京东,
          },
          maxTagCount: 'responsive',
        },
        formItemProps: {
          label: '账单项目',
          name: 'categoryIdList',
        },
      },
      {
        type: 'shopSelect',
        fieldProps: {
          request: basicQueryShopList,
          searchKey: 'shopName',
          mode: 'multiple',
          fieldNames: {
            label: 'shopName',
            value: 'id',
            searchKey: 'shopName',
          },
          params: {
            platformTypes: [PlatformTypeEnum.京东],
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIdList',
        },
      },
      {
        // 费用结算时间
        type: 'rangePicker',
        fieldProps: {
          fieldNames: {
            start: 'settlementTimeStart',
            end: 'settlementTimeEnd',
          },
          startFormat: defaultDateFormat.startTime,
          endFormat: defaultDateFormat.lastTime,
          defaultValue: [dayjs().startOf('day').subtract(6, 'd'), dayjs()],
        },
        formItemProps: {
          label: '费用结算时间',
          name: 'settlementTime',
        },
      },
      {
        // 记录编号批量
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入记录编号',
          showConfig: false,
        },
        formItemProps: {
          label: '记录编号',
          name: 'recordNoList',
        },
      },
      // 线上单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入线上单号',
          showConfig: false,
        },
        formItemProps: {
          label: '线上单号',
          name: 'onlineNoList',
        },
      },
      // 订单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入交易订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '交易订单号',
          name: 'platformOrderNoList',
        },
      },
      // 商户订单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商户订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '商户订单号',
          name: 'merchantOrderNoList',
        },
      },
      // 交易备注 input
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入交易备注',
        },
        formItemProps: {
          label: '交易备注',
          name: 'remark',
        },
      },
      // 自定义备注 input
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入自定义备注',
        },
        formItemProps: {
          label: '自定义备注',
          name: 'customRemark',
        },
      },
      // 收支方向 收入、支出 单选
      {
        type: 'select',
        fieldProps: {
          placeholder: '请选择收支方向',
          options: enumToOptions(Direction),
        },
        formItemProps: {
          label: '收支方向',
          name: 'direction',
        },
      },
      ...commonSearchColumns,
    ];
  }, [commonSearchColumns]);

  const columns = useMemo<
    TableColumnType<StockPlatformBillJdWalletSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '流水号',
        dataIndex: 'bizSerialNo',
        key: 'bizSerialNo',
      },
      {
        title: '交易订单号',
        dataIndex: 'platformOrderNo',
        key: 'platformOrderNo',
      },
      {
        title: '账户名称',
        dataIndex: 'account',
        key: 'account',
      },
      {
        title: '费用结算时间',
        dataIndex: 'settlementTime',
        key: 'settlementTime',
        width: ColumnWidth.Time,
      },
      {
        title: '账单日期',
        dataIndex: 'extFieldOne',
        key: 'extFieldOne',
        width: ColumnWidth.Time,
      },
      {
        title: '商户订单号',
        dataIndex: 'merchantOrderNo',
        key: 'merchantOrderNo',
      },
      {
        title: '交易备注',
        dataIndex: 'remark',
        key: 'remark',
      },
      {
        title: '交易类型',
        dataIndex: 'bizType',
        key: 'bizType',
      },
      // 收入金额
      {
        title: '收入金额',
        dataIndex: 'incomeAmount',
        key: 'incomeAmount',
      },
      // 支出金额
      {
        title: '支出金额',
        dataIndex: 'spendAmount',
        key: 'spendAmount',
      },
      {
        title: '账户余额',
        dataIndex: 'balance',
        key: 'balance',
      },
      // 币种
      {
        title: '币种',
        dataIndex: 'extFieldTwo',
        key: 'extFieldTwo',
      },
      // 记账请求号
      {
        title: '记账请求号',
        dataIndex: 'extOrderNoOne',
        key: 'extOrderNoOne',
      },
      // 业务订单号
      {
        title: '业务订单号',
        dataIndex: 'extOrderNoTow',
        key: 'extOrderNoTow',
      },
      {
        title: '拉取/导入时间',
        dataIndex: 'gmtModified',
        key: 'gmtModified',
        width: ColumnWidth.Time,
      },
      {
        title: '拉取/导入人',
        dataIndex: 'createUserName',
        key: 'createUserName',
      },
      ...commonProjectBillColumns,
    ];
  }, [commonFirstFiveColumns, commonProjectBillColumns]);

  return { columns, searchColumns, commonBeforeSearchData };
};
