import { useMemo } from 'react';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { ColumnWidth } from '@slt/base-ui';
import {
  basicQueryShopList,
  type StockPlatformBillJdDailySearchDTO,
} from '@slt/services';
import { enumToOptions, PlatformTypeEnum } from '@slt/utils';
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
  } = useCommonColumns<StockPlatformBillJdDailySearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.京东账单,
            platformBillSubType: platformBillSubType.京东日账单,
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
        // 账单日期
        type: 'rangePicker',
        fieldProps: {
          fieldNames: {
            start: 'billDateStart',
            end: 'billDateEnd',
          },
          startFormat: defaultDateFormat.startTime,
          endFormat: defaultDateFormat.lastTime,
        },
        formItemProps: {
          label: '账单日期',
          name: 'billDate',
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
      // 订单编号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入订单编号',
          showConfig: false,
        },
        formItemProps: {
          label: '订单编号',
          name: 'platformOrderNoList',
        },
      },
      // 钱包结算备注
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入钱包结算备注',
        },
        formItemProps: {
          label: '钱包结算备注',
          name: 'bizDesc',
        },
      },
      // 备注 input
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入备注',
        },
        formItemProps: {
          label: '备注',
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
    BizTableColumnType<StockPlatformBillJdDailySearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '单据编号',
        dataIndex: 'extOrderNoOne',
        key: 'extOrderNoOne',
      },
      {
        title: '订单编号',
        dataIndex: 'platformOrderNo',
        key: 'platformOrderNo',
      },
      {
        title: '商户订单号',
        dataIndex: 'merchantOrderNo',
        key: 'merchantOrderNo',
      },
      {
        title: '单据类型',
        dataIndex: 'bizType',
        key: 'bizType',
      },
      {
        title: '商品编号',
        dataIndex: 'platformGoodsNo',
        key: 'platformGoodsNo',
      },
      {
        title: '商品名称',
        dataIndex: 'platformGoodsName',
        key: 'platformGoodsName',
      },
      {
        title: '账单日期',
        dataIndex: 'extFieldOne',
        key: 'extFieldOne',
        width: ColumnWidth.Time,
      },
      {
        title: '费用结算时间',
        dataIndex: 'settlementTime',
        key: 'settlementTime',
        width: ColumnWidth.Time,
      },
      {
        title: '费用发生时间',
        dataIndex: 'occurrenceTime',
        key: 'occurrenceTime',
        width: ColumnWidth.Time,
      },
      // 费用项
      {
        title: '费用项',
        dataIndex: 'bizAmountType',
        key: 'bizAmountType',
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
      // 币种
      {
        title: '币种',
        dataIndex: 'extFieldTwo',
        key: 'extFieldTwo',
      },
      // 钱包结算备注
      {
        title: '钱包结算备注',
        dataIndex: 'bizDesc',
        key: 'bizDesc',
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
      },
      // 店铺号
      {
        title: '店铺号',
        dataIndex: 'extBizFieldTwo',
        key: 'extBizFieldTwo',
      },
      // 账户代码
      {
        title: '账户代码',
        dataIndex: 'account',
        key: 'account',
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
