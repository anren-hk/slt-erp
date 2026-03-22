import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Condition,
  Flex,
  Space,
  Table,
  Typography,
  useAuthProps,
  useDesignToken,
  useTableScrollY,
} from '@slt/base-ui';
import { AddStaffModal } from '@slt/biz-ui';
import { useRoleUsers, type Props } from './RoleUsers.biz';
import { authIdsMap } from '@/constants/authIds';

export const RoleUsers = (props: Props) => {
  const { users, authId, disabled, selectedRole } = props;

  const {
    selectedRowKeys,
    addStaffModalExtraQuery,
    handleAddStaffOk,
    handleSelectedChange,
    handleDeleteUsers,
  } = useRoleUsers(props);

  const token = useDesignToken();

  const { openTab } = useOpenTab();

  const { wrapperRef, scrollY } = useTableScrollY(token.paddingXS * 2);

  const authProps = useAuthProps({ authId, disabled });

  return (
    <Flex vertical style={{ height: '100%' }}>
      <Flex>
        <Condition visible={!!selectedRole?.admin}>
          <Typography.Text
            type="warning"
            className="h-[48px] px-xs leading-[48px]"
          >
            注：超级管理员角色，只有注册账号1个成员，且不允许添加、删除角色成员
          </Typography.Text>
        </Condition>

        <Condition visible={!selectedRole?.admin}>
          <Space
            style={{ width: '100%', padding: 8, backgroundColor: 'white' }}
          >
            <AddStaffModal
              triggerAuthId={authId}
              addAuthId={authIdsMap.staffInfo.add}
              disabled={disabled}
              extraQuery={addStaffModalExtraQuery}
              onOk={handleAddStaffOk}
              onAddStaffClick={() => openTab(routerMap.staffInfoAdd.route)}
            />
            <Button disabled={authProps.disabled} onClick={handleDeleteUsers}>
              移除
            </Button>
            <Typography.Text>
              已添加{` `}
              <Typography.Text className="text-primary">
                {users?.length ?? 0}
              </Typography.Text>
              {` `}个职员
            </Typography.Text>
          </Space>
        </Condition>
      </Flex>
      <Flex
        ref={wrapperRef}
        flex={1}
        style={{
          backgroundColor: token.colorBgLayout,
          padding: token.paddingXS,
        }}
      >
        <Table
          style={{
            backgroundColor: token.colorWhite,
          }}
          id="role-users"
          rowKey="id"
          dataSource={users}
          scroll={{ y: scrollY }}
          columns={[
            {
              title: '职员编号',
              dataIndex: 'userNo',
              key: 'userNo',
            },
            {
              title: '职员姓名',
              dataIndex: 'showName',
              key: 'showName',
            },
            {
              title: '所属部门',
              dataIndex: 'departmentName',
              key: 'departmentName',
            },
            {
              title: '手机号',
              dataIndex: 'contactMobile',
              key: 'contactMobile',
            },
          ]}
          rowSelection={
            authProps.disabled
              ? undefined
              : {
                  selectedRowKeys,
                  onChange: (keys, rows) => {
                    handleSelectedChange(rows);
                  },
                }
          }
          pagination={false}
        />
      </Flex>
    </Flex>
  );
};
