import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import { TableOperationGroup, Typography } from '@slt/base-ui';
import { OperationLogModal, TableDeleteConfirm } from '@slt/biz-ui';
import type { DepartmentUserDTO } from '@slt/services';
import { SystemLogType } from '@slt/utils';

export const useGetTableColumns = (props: {
  handleUserDelete: any;
  handleUnbindWechat: (id: number) => void;
  handleBindWechat: (id: number) => void;
}) => {
  const { handleUserDelete, handleUnbindWechat, handleBindWechat } = props;
  const { openTab } = useOpenTab();

  const tableColumns: TableColumnType<DepartmentUserDTO>[] = [
    {
      title: '职员编号',
      dataIndex: 'userNo',
      key: 'userNo',
      render: (value, record) => (
        <Typography.Link
          authId={authIdsMap.staffInfo.detail}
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
      title: '登录手机号',
      dataIndex: 'mobile',
      key: 'mobile',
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
      title: '是否登录账号',
      dataIndex: 'loginOpenValue',
      key: 'loginOpenValue',
    },
    {
      title: '登录方式',
      dataIndex: 'loginTypes',
      key: 'loginTypes',
    },
    {
      title: '登录账号名',
      dataIndex: 'loginName',
      key: 'loginName',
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
        <TableOperationGroup
          operationList={[
            {
              label: (
                <Typography.Link
                  authId={authIdsMap.staffInfo.edit}
                  onClick={() => {
                    openTab(routerMap.staffInfoEdit.route, {
                      search: { id: record.id },
                      canBack: true,
                    });
                  }}
                >
                  编辑
                </Typography.Link>
              ),
              authId: authIdsMap.staffInfo.edit,
              key: '编辑',
              show: true,
            },
            {
              label: (
                <Typography.Link
                  authId={authIdsMap.staffInfo.bindWechat}
                  onClick={() => handleBindWechat(record.id)}
                >
                  绑定微信
                </Typography.Link>
              ),
              authId: authIdsMap.staffInfo.bindWechat,
              key: '绑定微信',
              show: !record.wxBind && !!record.loginOpen,
            },
            {
              label: (
                <Typography.Link
                  authId={authIdsMap.staffInfo.unbindWechat}
                  onClick={() => handleUnbindWechat(record.id)}
                >
                  解绑微信
                </Typography.Link>
              ),
              authId: authIdsMap.staffInfo.unbindWechat,
              key: '解绑微信',
              show: !!record.wxBind && !!record.loginOpen,
            },
            {
              label: (
                <TableDeleteConfirm
                  authId={authIdsMap.staffInfo.delete}
                  title="温馨提示"
                  content="确定删除该职员吗？"
                  batchResult={false}
                  singleMsgField="errorMsg"
                  onConfirm={() => handleUserDelete([record.id])}
                />
              ),
              authId: authIdsMap.staffInfo.delete,
              key: '删除',
              show: true,
            },
            {
              label: (
                <Typography.Link
                  authId={authIdsMap.staffInfo.add} // 复制也算作新增了
                  onClick={() => {
                    openTab(routerMap.staffInfoAdd.route, {
                      search: { id: record.id, type: 'copy' },
                      canBack: true,
                    });
                  }}
                >
                  复制
                </Typography.Link>
              ),
              authId: authIdsMap.staffInfo.add,
              key: '复制',
              show: true,
            },
            {
              label: (
                <OperationLogModal
                  operateModule={routerMap.staffInfo.name}
                  searchSource={SystemLogType.ERP}
                  operateModuleList={[routerMap.staffInfo.name, '个人中心']}
                  id={String(record.id)}
                  tableId="1736304381"
                />
              ),
              key: 'log',
              show: true,
            },
          ]}
        />
      ),
    },
  ];

  return tableColumns;
};
