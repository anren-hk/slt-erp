import { Typography, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicTagListEnable,
  BasicTagType,
  type BossCustomerManagePageVO,
  type CustomerTagVO,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';

export const tableColumns: Array<TableColumnType<BossCustomerManagePageVO>> = [
  { title: '公司名称', key: 'tenantName', width: 'action' },
  { title: '手机号', key: 'mobile', width: 'remark' },
  {
    title: '平台标签',
    key: 'platformTagUnionList',
    render: (platformTagUnionList?: Array<CustomerTagVO>) => {
      return (
        <Typography.Text>
          {platformTagUnionList?.length
            ? platformTagUnionList.map((r) => r.tagName).join('、')
            : PLACEHOLDER}
        </Typography.Text>
      );
    },
  },
  {
    title: '状态',
    key: 'enable',
    width: 'number',
    render: (enable?: boolean): string => {
      return enable ? '启用' : '停用';
    },
  },
];

export const searchColumns: Array<QueryFormListItem> = [
  { type: 'input', formItemProps: { label: '公司名称', name: 'tenantName' } },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '平台标签',
      name: 'platformTagIdList',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      searchKey: 'tagName',
      request: (params: CommonRecord) =>
        basicTagListEnable({ ...params, tagType: BasicTagType['平台标签'] }),
    },
  },
];
