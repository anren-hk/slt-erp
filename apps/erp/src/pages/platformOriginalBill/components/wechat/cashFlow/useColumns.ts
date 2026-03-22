import {
  Direction,
  platformBillSubType,
  PlatformBillType,
} from '@/pages/platformOriginalBill/constants';
import { ColumnWidth } from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import {
  basicQueryShopList,
  type StockPlatformBillWxFlowsSearchDTO,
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
  } = useCommonColumns<StockPlatformBillWxFlowsSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.微信小店账单,
            platformBillSubType: platformBillSubType.微信视频号资金流水,
            platformType: PlatformTypeEnum.视频号小店,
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
            platformTypes: [PlatformTypeEnum.视频号小店],
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIdList',
        },
      },
      {
        // 记账时间范围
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
          label: '记账时间',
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
      // 关联订单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入关联订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '关联订单号',
          name: 'extOrderNoOneList',
        },
      },
      // 动账类型
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入动账类型',
        },
        formItemProps: {
          label: '动账类型',
          name: 'bizAmountType',
        },
      },
      // 详情
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入详情',
        },
        formItemProps: {
          label: '详情',
          name: 'bizDesc',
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
      ...commonSearchColumns,
    ];
  }, [commonSearchColumns]);

  const columns = useMemo<
    BizTableColumnType<StockPlatformBillWxFlowsSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '流水单号',
        dataIndex: 'bizSerialNo',
        key: 'bizSerialNo',
      },
      {
        title: '记账时间',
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
        title: '账户余额',
        dataIndex: 'balance',
        key: 'balance',
      },
      {
        title: '动账类型',
        dataIndex: 'bizAmountType',
        key: 'bizAmountType',
      },
      {
        title: '详情',
        dataIndex: 'bizDesc',
        key: 'bizDesc',
      },
      {
        title: '关联订单号',
        dataIndex: 'extOrderNoOne',
        key: 'extOrderNoOne',
      },
      {
        title: '关联售后单号',
        dataIndex: 'extOrderNoTow',
        key: 'extOrderNoTow',
      },
      {
        title: '关联提现单号',
        dataIndex: 'extBizFieldOne',
        key: 'extBizFieldOne',
      },
      {
        title: '关联保单号',
        dataIndex: 'extBizFieldTwo',
        key: 'extBizFieldTwo',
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
