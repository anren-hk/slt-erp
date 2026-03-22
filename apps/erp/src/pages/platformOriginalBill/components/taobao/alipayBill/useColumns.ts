import { useMemo } from 'react';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { ColumnWidth } from '@slt/base-ui';
import { enumToOptions, PlatformTypeEnum } from '@slt/utils';
import {
  Direction,
  platformBillSubType,
  PlatformBillType,
} from '@/pages/platformOriginalBill/constants';
import {
  basicQueryShopList,
  type StockPlatformBillTxAlipaySearchDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import { defaultDateFormat } from '@slt/base-utils';
import { useCommonColumns } from '../../useCommonColumns';

export const useColumns = () => {
  const {
    commonSearchColumns,
    commonFirstFiveColumns,
    commonProjectBillColumns,
    commonBeforeSearchData,
  } = useCommonColumns<StockPlatformBillTxAlipaySearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'billsProjectSelect',
        fieldProps: {
          platformParams: {
            platformBillType: PlatformBillType.淘系账单,
            platformBillSubType: platformBillSubType.淘系支付宝账单,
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
        // 发生时间范围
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
      // 业务流水号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入业务流水号',
          showConfig: false,
        },
        formItemProps: {
          label: '业务流水号',
          name: 'bizSerialNoList',
        },
      },
      // 账务订单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入账务订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '账务订单号',
          name: 'extOrderNoOneList',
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
      // 对方账号 input
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入对方账号',
        },
        formItemProps: {
          label: '对方账号',
          name: 'account',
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
    BizTableColumnType<StockPlatformBillTxAlipaySearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '账务订单号',
        dataIndex: 'extOrderNoOne',
        key: 'extOrderNoOne',
      },
      {
        title: '业务流水号',
        dataIndex: 'bizSerialNo',
        key: 'bizSerialNo',
      },
      {
        title: '商户订单号',
        dataIndex: 'merchantOrderNo',
        key: 'merchantOrderNo',
      },
      {
        title: '业务基础订单号',
        dataIndex: 'extOrderNoTow',
        key: 'extOrderNoTow',
      },
      {
        title: '商品名称',
        dataIndex: 'platformGoodsName',
        key: 'platformGoodsName',
      },
      {
        title: '对方账号',
        dataIndex: 'account',
        key: 'account',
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
        title: '账户余额',
        dataIndex: 'balance',
        key: 'balance',
      },
      {
        title: '业务类型',
        dataIndex: 'bizType',
        key: 'bizType',
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
      },
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '线上单号对应实际店铺',
        tooltips: '同一个支付宝绑定多店铺时，账单中线上单号对应的实际店铺',
        dataIndex: 'extFieldOne',
        key: 'extFieldOne',
        width: ColumnWidth.BillNo,
      },
      {
        title: '业务描述',
        dataIndex: 'bizDesc',
        key: 'bizDesc',
      },
      {
        title: '业务账单来源',
        dataIndex: 'extBizFieldOne',
        key: 'extBizFieldOne',
      },
      {
        title: '业务订单号',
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
