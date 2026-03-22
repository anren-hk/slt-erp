import { ColumnWidth, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { CustomerManageUserRoleDTO } from '@slt/services';

export const getColumns = (): Array<TableColumnType<CommonRecord>> => {
  return [
    {
      title: '登录手机号',
      key: 'mobile',
    },
    {
      title: '职员编号',
      key: 'userNo',
    },
    {
      title: '所属部门',
      key: 'departmentName',
    },
    {
      title: '所属角色',
      key: 'roleList',
      render: (_, { roleList = [] }) => {
        const roleNames = roleList.map(
          (r: CustomerManageUserRoleDTO) => r?.roleName || '',
        );
        return <span>{roleNames.join('、')}</span>;
      },
    },
    {
      title: '支持登录',
      key: 'loginOpenValue',
    },
    {
      title: '职员名称',
      key: 'showName',
    },
    {
      title: '登录时间',
      key: 'lastLoginTime',
      width: ColumnWidth.Time,
    },
  ];
};
