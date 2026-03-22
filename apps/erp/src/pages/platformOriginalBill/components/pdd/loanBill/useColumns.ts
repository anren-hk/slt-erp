import { useMemo } from 'react';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import { enumToOptions, PlatformTypeEnum } from '@slt/utils';
import {
  basicQueryShopList,
  type StockPlatformBillPddBillSearchDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import { defaultDateFormat } from '@slt/base-utils';
import {
  Direction,
  platformBillSubType,
  PlatformBillType,
} from '@/pages/platformOriginalBill/constants';
import { useCommonColumns } from '../../useCommonColumns';

export const useColumns = () => {
  const {
    commonSearchColumns,
    commonFirstFiveColumns,
    commonProjectBillColumns,
    commonBeforeSearchData,
  } = useCommonColumns<StockPlatformBillPddBillSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.拼多多账单,
            platformBillSubType: platformBillSubType.拼多多货款账单,
            platformType: PlatformTypeEnum.拼多多,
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
            platformTypes: [PlatformTypeEnum.拼多多],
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
            start: 'occurrenceTimeStart',
            end: 'occurrenceTimeEnd',
          },
          startFormat: defaultDateFormat.startTime,
          endFormat: defaultDateFormat.lastTime,
          defaultValue: [dayjs().startOf('day').subtract(6, 'd'), dayjs()],
        },
        formItemProps: {
          label: '发生时间',
          name: 'occurrenceTime',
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
      // 账务类型 input
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入账务类型',
        },
        formItemProps: {
          label: '账务类型',
          name: 'bizAmountType',
        },
      },
      // 账单类型 select 货款账户、营销账户
      {
        type: 'select',
        fieldProps: {
          placeholder: '请选择账单类型',
          options: [
            { label: '货款账户', value: '货款账户' },
            { label: '营销账户', value: '营销账户' },
          ],
        },
        formItemProps: {
          label: '账单类型',
          name: 'bizFundingChannel',
        },
      },
      // 备注 input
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
    TableColumnType<StockPlatformBillPddBillSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '商户订单号',
        dataIndex: 'merchantOrderNo',
        key: 'merchantOrderNo',
      },
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      // 账务类型
      {
        title: '账务类型',
        dataIndex: 'bizAmountType',
        key: 'bizAmountType',
      },
      // 账单类型
      {
        title: '账单类型',
        dataIndex: 'bizFundingChannel',
        key: 'bizFundingChannel',
      },
      {
        title: '发生时间',
        dataIndex: 'occurrenceTime',
        key: 'occurrenceTime',
        width: ColumnWidth.Time,
      },
      {
        title: '收入金额',
        dataIndex: 'incomeAmount',
        key: 'incomeAmount',
      },
      {
        title: '支出金额',
        dataIndex: 'spendAmount',
        key: 'spendAmount',
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
      },
      {
        title: '业务描述',
        dataIndex: 'bizDesc',
        key: 'bizDesc',
      },
      {
        title: '导入时间',
        dataIndex: 'gmtModified',
        key: 'gmtModified',
        width: ColumnWidth.Time,
      },
      {
        title: '导入人',
        dataIndex: 'createUserName',
        key: 'createUserName',
      },
      ...commonProjectBillColumns,
    ];
  }, [commonFirstFiveColumns, commonProjectBillColumns]);

  return { columns, searchColumns, commonBeforeSearchData };
};
