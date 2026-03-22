import { Space, type TableColumnType, Image } from '@slt/base-ui';
import {
  enumToOptions,
  QimenConfigTypeEnum,
  QimenDockingOmsStatusEnum,
  QimenDockingWmsStatusEnum,
  QimenDockingCloudStatusEnum,
  QimenDockingStatusEnum,
} from '@slt/utils';
import { useMemo } from 'react';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { EditModal } from './components/EditModal';
import { ApplyModal } from './components/ApplyModal';
import { hubDockingQimenAppNameList } from '@slt/services';

export const useQimenDockingMgmt = (
  configType: string,
  reloadTable: () => void,
) => {
  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'rangePicker',
        formItemProps: {
          label: '申请时间',
          name: 'applyTime',
        },
        fieldProps: {
          format: 'YYYY-MM-DD',
          fieldNames: {
            start: 'startTime',
            end: 'endTime',
          },
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '客户名称',
          name: 'userName',
        },
      },
      {
        type: 'apiSelect',
        formItemProps: {
          label: '对接系统',
          name: 'configId',
        },
        fieldProps: {
          request: (params: any) =>
            hubDockingQimenAppNameList({ ...params, configType }),
          params: {
            configType,
          },
          fieldNames: {
            value: 'id',
            label: 'appName',
          },
        },
      },
      {
        type: 'select',
        fieldProps: {
          options: enumToOptions(
            configType === QimenConfigTypeEnum.WMS
              ? QimenDockingWmsStatusEnum
              : QimenDockingOmsStatusEnum,
          ),
        },
        formItemProps: {
          label: '对接状态',
          name: 'status',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '商家名称',
          name: 'sellerName',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '仓库ID',
          name: 'warehouseId',
        },
      },
    ];
  }, [configType]);

  const tableColumns: TableColumnType<CommonRecord>[] = useMemo(() => {
    return [
      {
        title: '客户名称',
        dataIndex: 'userName',
        key: 'userName',
        width: 120,
      },
      {
        title: '仓库ID',
        dataIndex: 'warehouseId',
        key: 'warehouseId',
        width: 120,
      },
      {
        title: '对接系统',
        dataIndex: 'dockingAppNameVO',
        key: 'dockingAppNameVO',
        width: 120,
        render: (_, record) => {
          const { appName, configType, appKey } = record.dockingAppNameVO || {};
          return appName ? `${appName}(${appKey})` : '-';
        },
      },
      {
        title: '商家名称',
        dataIndex: 'sellerName',
        key: 'sellerName',
        width: 120,
      },
      {
        title: '对接状态',
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (text) =>
          configType === QimenConfigTypeEnum['WMS']
            ? QimenDockingStatusEnum[text]
            : QimenDockingCloudStatusEnum[text],
      },
      ...(configType === QimenConfigTypeEnum['WMS']
        ? [
            {
              title: '申请截图',
              dataIndex: 'applyImg',
              key: 'applyImg',
              width: 120,
              render: (text: string) => {
                return text ? <Image width={24} height={24} src={text} /> : '-';
              },
            },
          ]
        : []),
      {
        title: '货主编码',
        dataIndex: 'ownerNo',
        key: 'ownerNo',
        width: 120,
      },
      {
        title: '申请时间',
        dataIndex: 'applyTime',
        key: 'applyTime',
        width: 120,
      },
      {
        title: '上线时间',
        dataIndex: 'onlineTime',
        key: 'onlineTime',
        width: 120,
      },
      {
        title: '操作',
        dataIndex: 'operation',
        key: 'operation',
        width: 'action',
        fixed: 'right',
        render: (_, record) => {
          const { status, id } = record;
          return (
            <Space>
              {status !== QimenDockingStatusEnum['已取消'] ? (
                <EditModal
                  id={id}
                  status={status}
                  configType={configType}
                  reload={reloadTable}
                  key="edit"
                  type="edit"
                />
              ) : null}
              {status === QimenDockingStatusEnum['待上线'] ? (
                <ApplyModal
                  id={id}
                  status={status}
                  configType={configType}
                  reload={reloadTable}
                  type="online"
                  key="online"
                />
              ) : null}
              {configType === QimenConfigTypeEnum['WMS'] &&
              status === QimenDockingStatusEnum['待确认'] ? (
                <ApplyModal
                  id={id}
                  status={status}
                  configType={configType}
                  reload={reloadTable}
                  type="confirm"
                  key="confirm"
                />
              ) : null}
            </Space>
          );
        },
      },
    ];
  }, [configType, reloadTable]);

  return {
    searchColumns,
    tableColumns,
  };
};
