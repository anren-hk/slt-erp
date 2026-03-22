import type { TableColumnType } from '@slt/base-ui';
import { Select, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

import { type QueryFormListItem } from '@slt/biz-ui';

import {
  iacUserSelectInputMore,
  promotionChannelSelectInput,
} from '@slt/services';
import {
  OperationTypeEnum,
  operationTypeOptions,
  OperatorSourceEnum,
  operatorSourceOptions,
} from './constants';

const handleGoodsCardClick = (data: CommonRecord) => {
  window.open(`/goodsDetail?id=${data}`);
};

export const getColumns = (): Array<TableColumnType<CommonRecord>> => {
  return [
    {
      title: '渠道名称',
      key: 'channelName',
    },
    {
      title: '操作端',
      key: 'operationSource',
      render: (value) => OperatorSourceEnum[value],
    },
    {
      title: '客户名称',
      key: 'customerName',
      // render: (value) => {
      //   const res = JSON.parse(value).reduce((pre: any, cur: any) => {
      //     pre += `${pushPageTypeEnum[cur]},`;
      //     return pre;
      //   }, '');
      //   return res.slice(0, -1);
      // },
    },
    {
      title: '联系人',
      key: 'contactPerson',
      // render: (value) => publishStatusTypeEnum[value],
    },
    {
      title: '手机号',
      key: 'contactMobile',
    },

    {
      title: '操作类型',
      key: 'operationType',
      render: (value) => OperationTypeEnum[value],
    },
    {
      title: '具体操作',
      key: 'marketGoodsSpuId',
      render: (value, record) => {
        if (
          OperationTypeEnum[record.operationType] == '查看推广商品详情' ||
          OperationTypeEnum[record.operationType] == '加分销'
        ) {
          return (
            <Typography.Link
              onClick={() => {
                handleGoodsCardClick(value);
              }}
            >
              {record.specOperation}
            </Typography.Link>
          );
        } else {
          return <Typography.Text>{record.specOperation}</Typography.Text>;
        }
      },
    },
    {
      title: '操作时间',
      key: 'operationTime',
    },
  ];
};

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'apiSelect',
    formItemProps: {
      label: '推广渠道名称',
      name: 'channelId',
    },
    fieldProps: {
      fieldNames: { label: 'key', value: 'value' },
      placeholder: '请选择',
      searchKey: 'key',
      allowClear: true,
      request: () => {
        return promotionChannelSelectInput({});
      },
      customizeOptions: (val, params) => {
        const data = val.filter((option) =>
          option.key.toLowerCase().includes(params.key?.toLowerCase() ?? ''),
        );
        return data.map((item) => {
          return (
            <Select.Option key={item.key} value={item.value}>
              {item.key}
            </Select.Option>
          );
        });
      },
    },
  },
  {
    key: 'contactId',
    type: 'staffSelect',
    fieldProps: {
      allowClear: true,
      params: {
        pageQuery: true,
      },
      placeholder: '请选择联系人',
      fieldNames: { label: 'label', value: 'value' },
      request: iacUserSelectInputMore,
      optionRender: (option: CommonRecord) => {
        const { label, departmentName } = option.data;
        return (
          <Typography.Text>
            {label}({departmentName ?? ''})
          </Typography.Text>
        );
      },
    },
    formItemProps: {
      label: '联系人',
      name: 'contactId',
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '手机号',
      name: 'contactMobile',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '操作端',
      name: 'operatorSource',
    },
    fieldProps: {
      placeholder: '请选择',
      options: operatorSourceOptions,
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '操作类型',
      name: 'operationType',
    },
    fieldProps: {
      placeholder: '请选择',
      options: operationTypeOptions,
    },
  },
];
