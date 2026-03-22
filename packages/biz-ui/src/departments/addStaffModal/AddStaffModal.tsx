import { Button, PlusOutlined, Typography, type AuthId } from '@slt/base-ui';
import { departmentBossRoleListUsers } from '@slt/services';
import { SelectionModal } from '../../selectionModal/SelectionModal';
import { type SelectionModalCommonProps } from '../../selectionModal/types';
import { useAddStaffModal } from './AddStaffModal.biz';

export type AddStaffModalProps = {
  triggerAuthId?: AuthId;
  addAuthId?: AuthId;
  disabled?: boolean;
  /** 是否是boss运营后台用 */
  isBoss?: boolean;
  extraQuery?: Record<string, any>;
  onOk: SelectionModalCommonProps<any>['onOk'];
  onAddStaffClick: () => void;
};

export const AddStaffModal = (props: AddStaffModalProps) => {
  const { isBoss, disabled, triggerAuthId, addAuthId } = props;
  const {
    treeRef,
    extraQuery,
    departments,
    departmentsFetching,
    selectedDepartment,
    handleTreeNodeSelect,
  } = useAddStaffModal(props);

  return (
    <SelectionModal
      title="添加职员"
      tableId="staff-selection-modal"
      wrapperClassName="h-full"
      onOk={props.onOk}
      trigger={(onClick) => (
        <Button
          authId={triggerAuthId}
          disabled={disabled}
          onClick={onClick}
          type="primary"
        >
          添加
        </Button>
      )}
      panel={{
        title: '职员名称',
        nameKey: 'showName',
      }}
      bizTable={{
        toolbar: {
          left: (
            <Typography.Link authId={addAuthId} onClick={props.onAddStaffClick}>
              <PlusOutlined className="mr-xxs" />
              新增职员
            </Typography.Link>
          ),
        },
        extraQuery,
        treeProps: {
          searchPlaceholder: '请输入部门名称定位',
          selectedKeys: selectedDepartment ? [selectedDepartment?.key] : [],
          draggable: false,
          showSearch: true,
          treeRef,
          treeLoading: departmentsFetching,
          treeData: departments,
          onSelect: handleTreeNodeSelect,
        },
        search: {
          searchColumns: [
            {
              type: 'input',
              formItemProps: {
                label: '',
                name: 'userNoOrNameOrMobile',
              },
              fieldProps: {
                placeholder: '请输入职员编码/名称/手机号查询',
              },
            },
          ],
          proportion: 2,
          style: {
            marginBottom: 0,
            padding: '4px 0 0',
          },
        },
        requestConfig: {
          api: {
            url: departmentBossRoleListUsers({} as any).url,
          },
        },
        table: {
          // TODO: situ 20241122 - 动态计算有问题，需要修复一下
          // scroll: { y: 400 },
          id: 'staff-selection-modal',
          rowSelection: { type: 'checkbox', showSelectedCount: false },
          columns: [
            {
              title: '职员编码',
              dataIndex: 'userNo',
              key: 'userNo',
            },
            {
              title: '职员姓名',
              dataIndex: 'showName',
              key: 'showName',
            },
            ...(isBoss
              ? []
              : [
                  {
                    title: '登录账户名',
                    dataIndex: 'loginName',
                    key: 'loginName',
                  },
                  {
                    title: '登录方式',
                    dataIndex: 'loginTypes',
                    key: 'loginTypes',
                  },
                ]),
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
          ],
        },
      }}
    />
  );
};
