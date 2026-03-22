import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, GoodsImage, Switch } from '@slt/base-ui';
import { AddLogisticsResource } from './components/addLogisticsResource/AddLogisticsResource';
import { logisticsTypeOptions } from '../constants';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { LogisticsResourceItemDTO } from '@slt/services';

export const getColumns = (props: {
  onEnable: (id: string, value: boolean) => void;
  onReload: () => void;
}): TableColumnType<LogisticsResourceItemDTO>[] => {
  const { onEnable, onReload } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '物流资源名称',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Action,
      title: '物流资源编码',
      dataIndex: 'logisticsCode',
      key: 'logisticsCode',
    },
    {
      width: ColumnWidth.Action,
      title: '排序',
      dataIndex: 'sort',
      key: 'sort',
    },
    {
      width: ColumnWidth.Remark,
      title: '物流LOGO',
      dataIndex: 'logisticsLogoUrl',
      key: 'logisticsLogoUrl',
      render: (text) => {
        return text ? <GoodsImage size="small" src={text} /> : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '物流类型',
      dataIndex: 'logisticsTypeCaption',
      key: 'logisticsTypeCaption',
    },
    {
      width: ColumnWidth.Remark,
      title: '启用状态',
      dataIndex: 'enable',
      key: 'enable',
      render: (val, record) => {
        const { id } = record;
        return (
          <Switch
            checked={Boolean(val)}
            onChange={(value) => onEnable(id, value)}
            enableAuthId="244"
            disuseAuthId="245"
          />
        );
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
      width: ColumnWidth.Action,
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { id } = record;
        return (
          <AddLogisticsResource id={id} onReload={onReload} authId="243" />
        );
      },
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'input',
      formItemProps: {
        label: '物流资源名称',
        name: 'logisticsName',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '物流资源编码',
        name: 'logisticsCode',
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '物流类型',
        name: 'logisticsType',
      },
      fieldProps: {
        options: logisticsTypeOptions,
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
  ];
};
