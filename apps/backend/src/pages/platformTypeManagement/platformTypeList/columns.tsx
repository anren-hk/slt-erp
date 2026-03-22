import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, GoodsImage, Switch } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { AddPlatformType } from '../addPlatformType/AddPlatformType';
import type { Options } from '../types';

export const getColumns = (props: {
  dockingTypeList: Options[];
  authTypeList: Options[];
  onEnable: (id: string, value: boolean) => void;
  onReload: () => void;
}): TableColumnType<CommonRecord>[] => {
  const { dockingTypeList, authTypeList, onEnable, onReload } = props;
  return [
    {
      width: ColumnWidth.Remark,
      title: '平台名称',
      dataIndex: 'platformName',
      key: 'platformName',
    },
    {
      width: ColumnWidth.Remark,
      title: '平台代码',
      dataIndex: 'platformCode',
      key: 'platformCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '平台LOGO',
      dataIndex: 'platformLogoUrl',
      key: 'platformLogoUrl',
      render: (val) => {
        return val ? <GoodsImage size="small" src={val} /> : null;
      },
    },
    {
      width: ColumnWidth.RowIndex,
      title: '排序',
      dataIndex: 'sortIndex',
      key: 'sortIndex',
    },
    {
      width: ColumnWidth.RowIndex,
      title: '启用状态',
      dataIndex: 'enable',
      key: 'enable',
      render: (val, record) => {
        const { id } = record;
        return (
          <Switch
            checked={Boolean(val)}
            onChange={(value) => onEnable(id, value)}
            enableAuthId="2084"
            disuseAuthId="2085"
          />
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '对接类型',
      dataIndex: 'dockingTypeCaption',
      key: 'dockingTypeCaption',
    },
    {
      width: ColumnWidth.Remark,
      title: '授权类型',
      dataIndex: 'authTypeCaption',
      key: 'authTypeCaption',
    },
    {
      width: ColumnWidth.Remark,
      title: '服务订购费用',
      dataIndex: 'orderingFee',
      key: 'orderingFee',
    },
    {
      width: ColumnWidth.Remark,
      title: '服务返款费用',
      dataIndex: 'refundFee',
      key: 'refundFee',
    },
    {
      width: ColumnWidth.Remark,
      title: '平台服务费率(%)',
      dataIndex: 'rate',
      key: 'rate',
    },
    {
      width: ColumnWidth.Action,
      title: '授权说明文档',
      dataIndex: 'authDescUrl',
      key: 'authDescUrl',
      render: (text) => {
        return text ? (
          <a href={text} target="_blank" rel="noreferrer">
            {text}
          </a>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '创建时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
    },
    {
      width: ColumnWidth.Action,
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },
    {
      width: ColumnWidth.Remark,
      title: '更新人',
      dataIndex: 'modifiedUserName',
      key: 'modifiedUserName',
    },
    {
      fixed: 'right',
      width: ColumnWidth.Remark,
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { id } = record;
        return (
          <AddPlatformType
            authId="240"
            id={id}
            dockingTypeList={dockingTypeList}
            authTypeList={authTypeList}
            onReload={onReload}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (props: {
  dockingTypeList: Options[];
  authTypeList: Options[];
}): QueryFormListItem[] => {
  const { dockingTypeList, authTypeList } = props;
  return [
    {
      type: 'input',
      formItemProps: {
        label: '平台名称',
        name: 'platformName',
      },
      fieldProps: {
        maxLength: 30,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '平台代码',
        name: 'platformCode',
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '启用状态',
        name: 'enable',
      },
      fieldProps: {
        options: [
          { label: '启用', value: '1' },
          { label: '停用', value: '0' },
        ],
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '对接类型',
        name: 'dockingType',
      },
      fieldProps: {
        options: dockingTypeList,
        fieldNames: {
          label: 'key',
        },
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '授权类型',
        name: 'authType',
      },
      fieldProps: {
        options: authTypeList,
        fieldNames: {
          label: 'key',
        },
      },
    },
  ];
};
