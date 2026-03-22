import {
  Button,
  Modal,
  msgSuccess,
  Space,
  Switch,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  BizTable,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  hubDockingQimenAppKeyDelete,
  hubDockingQimenAppKeyList,
  hubDockingQimenAppKeyUpdate,
  type AppKeyConfigPageQueryVO,
} from '@slt/services';
import {
  QimenConfigTypeEnum,
  EnableNumberEnum,
  enumToOptions,
} from '@slt/utils';
import { useRef, useCallback, useMemo } from 'react';
import { AddMSModal } from './AddMSModal';
import { useMutation } from '@slt/net-query';

type MSMgmtModalProps = {
  type: QimenConfigTypeEnum;
};

export const MSMgmtModal = ({ type }: MSMgmtModalProps) => {
  const tableRef = useRef<BizTableRef<AppKeyConfigPageQueryVO>>(null);

  const { mutate: deleteAppKey } = useMutation(hubDockingQimenAppKeyDelete);

  const { mutate: updateAppKey } = useMutation(hubDockingQimenAppKeyUpdate);

  const configType = type === QimenConfigTypeEnum.WMS ? 'WMS' : 'OMS';
  const authId = type === QimenConfigTypeEnum.WMS ? '871' : '870';
  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const handleDelete = useCallback(
    (id: string) => {
      Modal.confirm({
        title: '提示',
        content: '是否确认删除当前Appkey?',
        onOk: async () => {
          const res = await deleteAppKey({ id });
          if (res.success) {
            msgSuccess('删除成功');
            reloadTable();
          }
        },
      });
    },
    [deleteAppKey, reloadTable],
  );

  const handleUpdate = useCallback(
    async (id: string, enable: boolean) => {
      const res = await updateAppKey({ id, enable });
      if (res.success) {
        msgSuccess(`${enable ? '启用' : '禁用'}成功`);
        reloadTable();
      }
    },
    [reloadTable, updateAppKey],
  );

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: `${configType}名称`,
          name: 'appName',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: 'AppKey',
          name: 'appKey',
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '启用状态',
          name: 'enable',
        },
        fieldProps: {
          options: enumToOptions(EnableNumberEnum),
        },
      },
    ];
  }, [configType]);

  const tableColumns: TableColumnType<AppKeyConfigPageQueryVO>[] =
    useMemo(() => {
      return [
        {
          title: `${configType}名称`,
          dataIndex: 'appName',
          key: 'appName',
          width: 180,
        },
        {
          title: 'AppKey',
          dataIndex: 'appKey',
          key: 'appKey',
          width: 180,
        },
        {
          title: '启用状态',
          dataIndex: 'enable',
          key: 'enable',
          render: (_, record) => {
            return (
              <Switch
                checked={record.enable}
                onChange={(checked) => handleUpdate(record.id, checked)}
              />
            );
          },
        },
        {
          title: '备注',
          dataIndex: 'remark',
          key: 'remark',
          width: 220,
        },
        // 需求变更 - 暂时不展示删除操作
        {
          title: '操作',
          dataIndex: 'operation',
          key: 'operation',
          render: (_, record) => {
            return (
              <Typography.Link onClick={() => handleDelete(record.id)}>
                删除
              </Typography.Link>
            );
          },
        },
      ];
    }, [configType, handleDelete, handleUpdate]);

  return (
    <Modal
      title={`${configType}管理`}
      type="edit"
      size="xl"
      footer={false}
      fixedMaxHeight
      trigger={<Button authId={authId}>{configType}管理</Button>}
    >
      <BizTable
        requestConfig={{
          api: hubDockingQimenAppKeyList(),
          extraParams: {
            configType: type,
          },
        }}
        table={{
          tableRef,
          rowKey: 'id',
          id: 'qimenDockingMgmt',
          columns: tableColumns,
          rowSelection: false,
        }}
        toolbar={{
          left: (
            <Space>
              <AddMSModal type={type} reload={reloadTable} />
            </Space>
          ),
        }}
        showRowIndex
        search={{
          searchColumns,
          proportion: 4,
        }}
      />
    </Modal>
  );
};
