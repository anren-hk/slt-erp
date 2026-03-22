import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import { Space, Typography } from '@slt/base-ui';
import { OperationLogModal, TableDeleteConfirm } from '@slt/biz-ui';
import type { DepartmentUserDTO } from '@slt/services';
import { SystemLogType } from '@slt/utils';

export const useGetTableColumns = (props: any) => {
  const { handleUserDelete } = props;

  const { openTab } = useOpenTab();

  const tableColumns: TableColumnType<DepartmentUserDTO>[] = [
    {
      title: '职员编号',
      dataIndex: 'userNo',
      key: 'userNo',
      render: (value, record) => (
        <Typography.Link
          authId="292"
          onClick={() => {
            openTab(routerMap.staffInfoDetail.route, {
              search: { id: record.id },
              canBack: true,
            });
          }}
        >
          {value}
        </Typography.Link>
      ),
    },
    {
      title: '职员姓名',
      dataIndex: 'showName',
      key: 'showName',
    },
    {
      title: '手机号',
      dataIndex: 'contactMobile',
      key: 'contactMobile',
    },
    {
      title: '所属部门',
      dataIndex: 'departmentName',
      key: 'departmentName',
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      title: '是否允许登录',
      dataIndex: 'loginOpenValue',
      key: 'loginOpenValue',
    },
    {
      title: '登录账号',
      dataIndex: 'mobile',
      key: 'mobile',
    },
    {
      title: '所属角色',
      dataIndex: 'roleList',
      key: 'roleList',
      render: (value) => value?.map((item: any) => item.roleName).join('、'),
    },
    {
      title: '状态',
      dataIndex: 'enableValue',
      key: 'enableValue',
    },
    {
      title: '上次登录时间',
      dataIndex: 'lastLoginTime',
      key: 'lastLoginTime',
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      key: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 'action',
      fixed: 'right',
      render: (value, record) => (
        <Space>
          <Typography.Link
            authId="292"
            onClick={() => {
              openTab(routerMap.staffInfoDetail.route, {
                search: { id: record.id },
                canBack: true,
              });
            }}
          >
            详情
          </Typography.Link>
          <Typography.Link
            authId="231"
            onClick={() => {
              openTab(routerMap.staffInfoEdit.route, {
                search: { id: record.id },
                canBack: true,
              });
            }}
          >
            编辑
          </Typography.Link>
          <TableDeleteConfirm
            authId="232"
            title="温馨提示"
            content="确定删除该职员吗？"
            batchResult={false}
            singleMsgField="errorMsg"
            onConfirm={() => handleUserDelete([record.id])}
          />
          <OperationLogModal
            operateModule={routerMap.staffInfo.name}
            searchSource={SystemLogType.BACKEND}
            id={record.id}
            operateModuleList={[routerMap.staffInfo.name, '个人中心']}
            tableId="1736304188"
          />
        </Space>
      ),
    },
  ];

  return tableColumns;
};
