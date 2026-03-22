import { useMemo } from 'react';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { ColumnWidth } from '@slt/base-ui';
import {
  basicQueryShopList,
  type StockPlatformBillKsWalletSearchDTO,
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
  } = useCommonColumns<StockPlatformBillKsWalletSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.快手账单,
            platformBillSubType: platformBillSubType.快手安心钱包,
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
        // 入账时间范围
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
          label: '入账时间',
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
      // 关联业务单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入关联业务单号',
          showConfig: false,
        },
        formItemProps: {
          label: '关联业务单号',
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
      // 描述
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入描述',
        },
        formItemProps: {
          label: '描述',
          name: 'bizDesc',
        },
      },
      // 备注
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
    BizTableColumnType<StockPlatformBillKsWalletSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '账务流水号',
        dataIndex: 'bizSerialNo',
        key: 'bizSerialNo',
      },
      {
        title: '关联业务单号',
        dataIndex: 'extOrderNoOne',
        key: 'extOrderNoOne',
      },
      {
        title: '入账时间',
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
        title: '期末余额',
        dataIndex: 'balance',
        key: 'balance',
      },
      {
        title: '业务类型',
        dataIndex: 'bizType',
        key: 'bizType',
      },
      {
        title: '描述',
        dataIndex: 'bizDesc',
        key: 'bizDesc',
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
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
