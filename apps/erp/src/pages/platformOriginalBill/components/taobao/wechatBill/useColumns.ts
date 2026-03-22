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
  type StockPlatformBillTxWechatSearchDTO,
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
  } = useCommonColumns<StockPlatformBillTxWechatSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.淘系账单,
            platformBillSubType: platformBillSubType.淘系微信账单,
            platformType: PlatformTypeEnum.淘宝,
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
            platformTypes: [
              PlatformTypeEnum.天猫,
              PlatformTypeEnum.淘宝,
              PlatformTypeEnum.淘工厂,
            ],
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
      // 淘宝订单编号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入淘宝订单编号',
          showConfig: false,
        },
        formItemProps: {
          label: '淘宝订单编号',
          name: 'platformOrderNoList',
        },
      },
      // 支付流水号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入支付流水号',
          showConfig: false,
        },
        formItemProps: {
          label: '支付流水号',
          name: 'bizSerialNoList',
        },
      },
      // 业务描述 input
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入业务描述',
        },
        formItemProps: {
          label: '业务描述',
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
    BizTableColumnType<StockPlatformBillTxWechatSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '淘宝订单编号',
        dataIndex: 'platformOrderNo',
        key: 'platformOrderNo',
      },
      {
        title: '支付流水号',
        dataIndex: 'bizSerialNo',
        key: 'bizSerialNo',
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
        title: '入账类型',
        dataIndex: 'bizType',
        key: 'bizType',
      },
      {
        title: '业务描述',
        dataIndex: 'bizDesc',
        key: 'bizDesc',
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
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
