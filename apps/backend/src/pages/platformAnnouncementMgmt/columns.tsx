import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Flex, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { TableDeleteConfirm, type QueryFormListItem } from '@slt/biz-ui';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { type NetQueryDataType } from '@slt/net-query';
import {
  AnnouncementTypeEnum,
  publishStatusTypeEnum,
  pushPageTypeEnum,
} from './constants';

export const useGetColumns = (delFun: {
  (id: string | number): Promise<NetQueryDataType<any>>;
  (arg0: any): Promise<NetQueryDataType<boolean>>;
}): Array<TableColumnType<CommonRecord>> => {
  const { openTab } = useOpenTab();

  return [
    {
      title: '公告标题',
      key: 'title',
    },
    {
      title: '公告类型',
      key: 'type',
      render: (value) => AnnouncementTypeEnum[value],
    },
    {
      title: '推送页面',
      key: 'pushPage',
      render: (value) => {
        const res = JSON.parse(value).reduce((pre: any, cur: any) => {
          pre += `${pushPageTypeEnum[cur]},`;
          return pre;
        }, '');
        return res.slice(0, -1);
      },
    },
    {
      title: '发布状态',
      key: 'publishStatus',
      render: (value) => publishStatusTypeEnum[value],
    },
    {
      title: '发布时间',
      key: 'publishTime',
    },
    {
      title: '发布人',
      key: 'publishUser',
    },
    {
      title: '创建时间',
      key: 'gmtCreate',
    },
    {
      title: '创建人',
      key: 'createUserName',
    },
    {
      title: '修改时间',
      key: 'gmtModified',
    },
    {
      title: '修改人',
      key: 'modifiedUserName',
    },
    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      width: ColumnWidth.Action,
      render: (_, record) => {
        return (
          <Flex gap={6}>
            <Typography.Link
              authId="2037"
              onClick={() => {
                openTab(routerMap.editPlatformAnnouncement.route, {
                  search: { id: record.id },
                  canBack: true,
                  refresh: true,
                });
              }}
            >
              修改
            </Typography.Link>
            <TableDeleteConfirm
              authId="2038"
              title="温馨提示"
              content="确定删除该公告吗？"
              batchResult={false}
              onConfirm={() => delFun(record.id)}
            />
          </Flex>
        );
      },
    },
  ];
};

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: {
      label: '公告标题',
      name: 'title',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '发布状态',
      name: 'publishStatus',
    },
    fieldProps: {
      placeholder: '请选择',

      options: [
        { label: '未发布', value: 0 },
        { label: '已发布', value: 1 },
      ],
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '公告类型',
      name: 'types',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      options: [
        { label: '版本更新', value: 1 },
        { label: '系统公告', value: 2 },
      ],
    },
  },
];
