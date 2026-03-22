import { useMemo } from 'react';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { ColumnWidth } from '@slt/base-ui';
import {
  basicQueryShopList,
  type StockPlatformBillKsGoodsPaymentSearchDTO,
} from '@slt/services';
import {
  Direction,
  platformBillSubType,
  PlatformBillType,
} from '@/pages/platformOriginalBill/constants';
import { enumToOptions, PlatformTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { defaultDateFormat } from '@slt/base-utils';
import { useCommonColumns } from '../../useCommonColumns';

export const useColumns = () => {
  const {
    commonSearchColumns,
    commonFirstFiveColumns,
    commonProjectBillColumns,
    commonBeforeSearchData,
  } = useCommonColumns<StockPlatformBillKsGoodsPaymentSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.快手账单,
            platformBillSubType: platformBillSubType.快手货款账单,
            platformType: PlatformTypeEnum.快手,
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
            platformTypes: [PlatformTypeEnum.快手],
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIdList',
        },
      },
      {
        // 结算时间范围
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
        // 下单时间范围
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
      // 自定义备注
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
      // 收支方向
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
      // 资金渠道
      {
        type: 'select',
        fieldProps: {
          placeholder: '请选择资金渠道',
          mode: 'multiple',
          maxTagCount: 'responsive',
          allowClear: true,
          options: [
            {
              label: 'WECHAT_SPT',
              value: 'WECHAT_SPT',
            },
            {
              label: 'ALIPAY_ZFT',
              value: 'ALIPAY_ZFT',
            },
            {
              label: 'PINGAN_JZB',
              value: 'PINGAN_JZB',
            },
            {
              label: '其他',
              value: '其他',
            },
          ],
        },
        formItemProps: {
          label: '资金渠道',
          name: 'bizFundingChannelList',
        },
      },
      ...commonSearchColumns,
    ];
  }, [commonSearchColumns]);

  const columns = useMemo<
    BizTableColumnType<StockPlatformBillKsGoodsPaymentSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '订单号',
        dataIndex: 'platformOrderNo',
        key: 'platformOrderNo',
      },
      {
        title: '业务类型',
        dataIndex: 'bizAmountType',
        key: 'bizAmountType',
      },
      {
        title: '结算时间',
        dataIndex: 'settlementTime',
        key: 'settlementTime',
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
        title: '订单创建时间',
        dataIndex: 'occurrenceTime',
        key: 'occurrenceTime',
        width: ColumnWidth.Time,
      },
      {
        title: '商品ID',
        dataIndex: 'platformGoodsNo',
        key: 'platformGoodsNo',
      },
      {
        title: '商品名称',
        dataIndex: 'platformGoodsName',
        key: 'platformGoodsName',
      },
      {
        title: '商品数量',
        dataIndex: 'platformGoodsCount',
        key: 'platformGoodsCount',
      },
      {
        title: '达人ID',
        dataIndex: 'extFieldOne',
        key: 'extFieldOne',
      },
      {
        title: '团长ID',
        dataIndex: 'extFieldTwo',
        key: 'extFieldTwo',
      },
      {
        title: 'MCN机构ID',
        dataIndex: 'extFieldThree',
        key: 'extFieldThree',
      },
      {
        title: '佣金模式',
        dataIndex: 'extBizFieldOne',
        key: 'extBizFieldOne',
      },
      {
        title: '结算规则',
        dataIndex: 'extBizFieldTwo',
        key: 'extBizFieldTwo',
      },
      {
        title: '资金渠道',
        dataIndex: 'bizFundingChannel',
        key: 'bizFundingChannel',
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
      },
      {
        title: '消费金信息',
        dataIndex: 'extFieldFour',
        key: 'extFieldFour',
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
