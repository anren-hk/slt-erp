import { useMemo } from 'react';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { ColumnWidth } from '@slt/base-ui';
import {
  basicQueryShopList,
  type StockPlatformBillKsRefundSearchDTO,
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
  } = useCommonColumns<StockPlatformBillKsRefundSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.快手账单,
            platformBillSubType: platformBillSubType.快手结算后退款账单,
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
        // 退款成功时间范围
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
          label: '退款成功时间',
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
          placeholder: '请输入订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '订单号',
          name: 'platformOrderNoList',
        },
      },
      // 退款单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入退款单号',
          showConfig: false,
        },
        formItemProps: {
          label: '退款单号',
          name: 'extOrderNoOneList',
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
      // 资金渠道，下拉多选
      {
        type: 'select',
        fieldProps: {
          placeholder: '请选择资金渠道',
          allowClear: true,
          options: [
            {
              label: '超售后期退款',
              value: '快手超售后期退款账单',
            },
            {
              label: '提前结算后退款',
              value: '提前结算后退款',
            },
          ],
        },
        formItemProps: {
          label: '资金渠道',
          name: 'bizFundingChannel',
        },
      },
      ...commonSearchColumns,
    ];
  }, [commonSearchColumns]);

  const columns = useMemo<
    BizTableColumnType<StockPlatformBillKsRefundSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '退款成功时间',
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
        title: '账务类型',
        dataIndex: 'bizAmountType',
        key: 'bizAmountType',
      },
      {
        title: '退款扣款明细',
        dataIndex: 'extBizFieldOne',
        key: 'extBizFieldOne',
      },
      {
        title: '订单号',
        dataIndex: 'platformOrderNo',
        key: 'platformOrderNo',
      },
      {
        title: '退款单号',
        dataIndex: 'extOrderNoOne',
        key: 'extOrderNoOne',
      },
      {
        title: '退款申请时间',
        dataIndex: 'occurrenceTime',
        key: 'occurrenceTime',
        width: ColumnWidth.Time,
      },
      {
        title: '渠道',
        dataIndex: 'bizFundingChannel',
        key: 'bizFundingChannel',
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
