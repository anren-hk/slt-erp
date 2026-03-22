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
  type StockPlatformBillDyBillSearchDTO,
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
  } = useCommonColumns<StockPlatformBillDyBillSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.抖音账单,
            platformBillSubType: platformBillSubType.抖音资金流水,
            platformType: PlatformTypeEnum.抖音,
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
            platformTypes: [PlatformTypeEnum.抖音],
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIdList',
        },
      },
      {
        // 结算时间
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
          label: '结算时间',
          name: 'settlementTime',
        },
      },
      {
        // 下单时间
        type: 'rangePicker',
        fieldProps: {
          fieldNames: {
            start: 'occurrenceTimeStart',
            end: 'occurrenceTimeEnd',
          },
          startFormat: defaultDateFormat.startTime,
          endFormat: defaultDateFormat.lastTime,
        },
        formItemProps: {
          label: '下单时间',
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
      // 订单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '订单号',
          name: 'platformOrderNoList',
        },
      },
      // 子订单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入子订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '子订单号',
          name: 'extOrderNoOneList',
        },
      },
      // 动账摘要 input
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入动账摘要',
        },
        formItemProps: {
          label: '动账摘要',
          name: 'bizType',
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
      // 结算账户 input
      {
        type: 'select',
        fieldProps: {
          placeholder: '请选择结算账户',
          mode: 'multiple',
          maxTagCount: 'responsive',
          allowClear: true,
          options: [
            {
              label: '聚合账户',
              value: '聚合账户',
            },
            {
              label: '微信',
              value: '微信',
            },
            {
              label: '支付宝',
              value: '支付宝',
            },
            {
              label: '合众账户',
              value: '合众账户',
            },
            {
              label: '其他',
              value: '其他',
            },
          ],
        },
        formItemProps: {
          label: '结算账户',
          name: 'bizFundingChannelList',
        },
      },
      ...commonSearchColumns,
    ];
  }, [commonSearchColumns]);

  const columns = useMemo<
    TableColumnType<StockPlatformBillDyBillSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '动账流水号',
        dataIndex: 'bizSerialNo',
        key: 'bizSerialNo',
      },
      // 订单号
      {
        title: '订单号',
        dataIndex: 'platformOrderNo',
        key: 'platformOrderNo',
      },
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      // 子订单号
      {
        title: '子订单号',
        dataIndex: 'extOrderNoOne',
        key: 'extOrderNoOne',
      },
      // 商品ID
      {
        title: '商品ID',
        dataIndex: 'platformGoodsNo',
        key: 'platformGoodsNo',
      },
      // 商品名称
      {
        title: '商品名称',
        dataIndex: 'platformGoodsName',
        key: 'platformGoodsName',
      },
      // 账务类型
      {
        title: '账务类型',
        dataIndex: 'bizAmountType',
        key: 'bizAmountType',
      },
      {
        title: '结算时间',
        dataIndex: 'settlementTime',
        key: 'settlementTime',
        width: ColumnWidth.Time,
      },
      // 动账摘要
      {
        title: '动账摘要',
        dataIndex: 'bizType',
        key: 'bizType',
      },
      // 下单时间
      {
        title: '下单时间',
        dataIndex: 'occurrenceTime',
        key: 'occurrenceTime',
        width: ColumnWidth.Time,
      },
      {
        title: '业务类型',
        dataIndex: 'extBizFieldOne',
        key: 'extBizFieldOne',
      },
      // 达人ID
      {
        title: '达人ID',
        dataIndex: 'extFieldOne',
        key: 'extFieldOne',
      },
      // 达人名称
      {
        title: '达人名称',
        dataIndex: 'extFieldTwo',
        key: 'extFieldTwo',
      },
      // 结算账户
      {
        title: '结算账户',
        dataIndex: 'bizFundingChannel',
        key: 'bizFundingChannel',
      },
      // 动账场景
      {
        title: '动账场景',
        dataIndex: 'extBizFieldTwo',
        key: 'extBizFieldTwo',
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
      },
      // 收入金额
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
        title: '拉取时间',
        dataIndex: 'gmtModified',
        key: 'gmtModified',
        width: ColumnWidth.Time,
      },
      {
        title: '拉取人',
        dataIndex: 'createUserName',
        key: 'createUserName',
      },
      ...commonProjectBillColumns,
    ];
  }, [commonFirstFiveColumns, commonProjectBillColumns]);

  return { columns, searchColumns, commonBeforeSearchData };
};
