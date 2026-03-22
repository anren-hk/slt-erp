import {
  Button,
  Flex,
  Space,
  Table,
  useAuthProps,
  useDesignToken,
  useTableScrollY,
} from '@slt/base-ui';
import { useRoleUsers, type Props } from './RoleUsers.biz';
import { AddStaffModal } from '@slt/biz-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export const RoleUsers = (props: Props) => {
  const { users, authId, disabled } = props;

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
        <Space style={{ width: '100%', padding: 8, backgroundColor: 'white' }}>
          <AddStaffModal
            triggerAuthId={authId}
            addAuthId="230"
            disabled={disabled}
            isBoss
            extraQuery={addStaffModalExtraQuery}
            onOk={handleAddStaffOk}
            onAddStaffClick={() => openTab(routerMap.staffInfoAdd.route)}
          />
          <Button disabled={authProps.disabled} onClick={handleDeleteUsers}>
            移除
          </Button>
          <div>
            已添加{` `}
            <span style={{ color: token.colorPrimary }}>
              {users?.length ?? 0}
            </span>
            {` `}个职员
          </div>
        </Space>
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
