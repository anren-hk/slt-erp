import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  Flex,
  GoodsImage,
  Switch,
  TableOperationGroup,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { AddWaybill } from './components/addWaybill/AddWaybill';
import { OperationLogModal } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { authIdsMap } from '@/constants/authIds';

export const getColumns = (props: {
  logisticsResourceNo?: string;
  onEnable: (id: string, value: boolean) => void;
  onReload: () => void;
}): TableColumnType<CommonRecord>[] => {
  const { logisticsResourceNo, onEnable, onReload } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '面单渠道',
      dataIndex: 'channelName',
      key: 'channelName',
      render: (val, record) => {
        const { channelLogo, channelName } = record;
        return (
          <Flex align="center">
            <GoodsImage src={channelLogo} size="small" preview={false} />
            <div className="pl-xxs">{channelName || '-'}</div>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '产品类型',
      dataIndex: 'baseProductTypeName',
      key: 'baseProductTypeName',
    },
    {
      width: ColumnWidth.Action,
      title: '标准模板',
      dataIndex: 'standardTemplateName',
      key: 'standardTemplateName',
    },
    {
      width: ColumnWidth.Action,
      title: '自定义模板',
      dataIndex: 'userDefinedTemplateName',
      key: 'userDefinedTemplateName',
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
            enableAuthId="2082"
            disuseAuthId="2083"
          />
        );
      },
    },
    {
      fixed: 'right',
      width: ColumnWidth.Remark,
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { userLogisticsId, id } = record;
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddWaybill
                    authId={authIdsMap.userLogistics.addWaybill}
                    userLogisticsId={userLogisticsId}
                    logisticsResourceNo={logisticsResourceNo}
                    id={id}
                    onReload={onReload}
                  />
                ),
                authId: authIdsMap.userLogistics.addWaybill,
                key: 'addWaybill',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.userLogistics.name}
                    searchSource={SystemLogType.ERP}
                    tableId={id}
                    id={id}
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
