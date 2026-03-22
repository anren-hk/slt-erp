import { AddLogistics } from '@/components/biz';
import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  GoodsImage,
  Switch,
  TableOperationGroup,
} from '@slt/base-ui';
import { OperationLogModal, type QueryFormListItem } from '@slt/biz-ui';
import { PayType } from '../constants';
import { AddWaybill } from '../waybillList/components/addWaybill/AddWaybill';
import type { UserLogisticsDTO } from '@slt/services';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';

export const getColumns = (props: {
  onEnable: (id: string, value: boolean) => void;
  onReload: () => void;
  onWaybillListReload: () => void;
}): TableColumnType<UserLogisticsDTO>[] => {
  const { onEnable, onReload, onWaybillListReload } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '物流名称',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Remark,
      title: '物流编码',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
    },
    {
      width: ColumnWidth.Remark,
      title: '物流Logo',
      dataIndex: 'logisticsResourceLogoUrl',
      key: 'logisticsResourceLogoUrl',
      render: (text) => {
        return text ? <GoodsImage size="small" src={text} /> : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '匹配关键字',
      dataIndex: 'keyWords',
      key: 'keyWords',
    },
    {
      width: ColumnWidth.Remark,
      title: '支付类型',
      dataIndex: 'payType',
      key: 'payType',
      render: (val) => {
        return PayType[val];
      },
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
            checked={val}
            onChange={(value) => onEnable(id, value)}
            enableAuthId="180"
            disuseAuthId="181"
          />
        );
      },
    },
    {
      width: 'time',
      title: '创建时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
    },
    {
      width: 'time',
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },
    {
      width: 'time',
      title: '更新人',
      dataIndex: 'modifiedUserName',
      key: 'modifiedUserName',
    },
    {
      fixed: 'right',
      width: 'action',
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { id, logisticsResourceNo } = record;

        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddLogistics
                    id={id}
                    record={record}
                    onReload={onReload}
                    authId="182"
                  />
                ),
                authId: '182',
                key: 'addLogistics',
                show: true,
              },
              {
                label: (
                  <AddWaybill
                    authId="183"
                    logisticsResourceNo={logisticsResourceNo}
                    userLogisticsId={id}
                    onReload={onWaybillListReload}
                  />
                ),
                authId: '183',
                key: 'addWaybill',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.userLogistics.name}
                    searchSource={SystemLogType.ERP}
                    tableId={record.id}
                    id={record.id}
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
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
        label: '物流名称',
        name: 'logisticsName',
      },
      fieldProps: {
        maxLength: 30,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '物流编码',
        name: 'logisticsNo',
      },
      fieldProps: {
        maxLength: 30,
      },
    },
  ];
};
