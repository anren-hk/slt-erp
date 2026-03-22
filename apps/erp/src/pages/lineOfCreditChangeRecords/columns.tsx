import { ColumnWidth, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { BillBusinessType, PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';

export const changeRecordColumns: TableColumnType<CommonRecord>[] = [
  { title: '单据编号', key: 'billNo', width: ColumnWidth.Action },
  { title: '单据日期', key: 'billDateTime', width: ColumnWidth.Time },
  { title: '单据类型', key: 'billTypeText', width: 120 },
  { title: '客户名称', key: 'customerName', width: 200 },
  {
    title: '信用额度变化量',
    key: 'amount',
    render: (_, record) => {
      const { amount, businessType } = record;

      if (isNil(amount)) {
        return PLACEHOLDER;
      }

      const color =
        businessType === BillBusinessType.信用额度削减 ? 'text-red' : '';
      return <span className={color}>{amount}</span>;
    },
  },
  { title: '创建人', key: 'createUserName' },
  { title: '创建时间', key: 'gmtCreate', width: ColumnWidth.Time },
  { title: '备注', key: 'remark', width: ColumnWidth.Remark },
];

export const searchColumns: QueryFormListItem[] = [
  {
    type: 'input',
    formItemProps: { label: '客户编码', name: 'merchantNo' },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'input',
    formItemProps: { label: '客户名称', name: 'merchantCustomName' },
    fieldProps: {
      placeholder: '请输入',
    },
  },
];
