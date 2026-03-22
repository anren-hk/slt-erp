import type { Key } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDepartmentRequest } from './hooks/useDepartmentRequest';
import { useDepartments } from '@slt/biz-ui';
import { useStaffBatchRequest } from './hooks/useStaffBatchRequest';
import {
  Modal,
  msgSuccess,
  msgWarn,
  useDesignToken,
  type TreeDataNodeWithParents,
  type TreeProps,
} from '@slt/base-ui';
import type { RawValue } from '@slt/utils';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { treeDataLoop } from '@slt/utils';
import type { DepartmentListAllDTO } from '@slt/services';

export const useStaffInfo = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const [selectedDepartment, setSelectedDepartment] = useState<
    DepartmentListAllDTO | undefined
  >(undefined);

  const treeRef = useRef<any>(null);

  const token = useDesignToken();

  const {
    departments,
    isLoading: departmentsFetchLoading,
    reload: departmentsReload,
  } = useDepartments();

  useEffect(() => {
    if (departments.length > 0) {
      // 如果有选中了，切在树数据内部就不set了
      let selectedExists = false;
      if (selectedDepartment) {
        treeDataLoop(departments, (node) => {
          if (node.key === selectedDepartment.key) {
            selectedExists = true;
          }
        });
      }

      if (!selectedExists) {
        treeRef.current?.setCurrentSelectNodes([departments[0]]);
        setSelectedDepartment(departments[0]);
      }
    }
  }, [departments, selectedDepartment]);

  const { departmentAdd, departmentRename, departmentDelete, departmentSort } =
    useDepartmentRequest();

  const { userEnable, userStop, userDelete } = useStaffBatchRequest();

  const handleTreeNodeSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
    setSelectedDepartment(info.node);
  };

  const handleTreeNodeChange = (params: {
    key: Key;
    value: string;
    node: TreeDataNodeWithParents;
    type: 'edit' | 'delete';
    treeData: TreeDataNodeWithParents[];
  }) => {
    if (params.type === 'edit') {
      // 编辑部门名称
      return departmentRename({
        id: params.key as string,
        departmentName: params.value,
      }).then((res) => {
        if (res.success) {
          msgSuccess('修改成功');
          departmentsReload();
        }
        return res;
      });
    } else if (params.type === 'delete') {
      // 如果部门有人数，提示删除弹窗
      if (params.node?.extra.num) {
        return Modal.info({
          title: '温馨提示',
          okText: '确定',
          content: (
            <>
              <div>当前部门或下级部门存在职员不允许直接删除！</div>
              <div style={{ color: token.colorTextTertiary }}>
                如需删除，请先将当前部门下的职员移除。
              </div>
            </>
          ),
        });
      }
      // 删除部门
      return departmentDelete({
        id: params.key as string,
      }).then((res) => {
        if (res.success) {
          msgSuccess('删除成功');
          departmentsReload();
        }
        return res;
      });
    }
  };

  const handleClickDelete = (node: TreeDataNodeWithParents) => {
    if (node.extra.num) {
      return Modal.info({
        title: '温馨提示',
        okText: '确定',
        content: (
          <>
            <div>当前部门或下级部门存在职员不允许直接删除！</div>
            <div style={{ color: token.colorTextTertiary }}>
              如需删除，请先将当前部门下的职员移除。
            </div>
          </>
        ),
      });
    } else {
      return Modal.confirm({
        title: '温馨提示',
        content: (
          <>
            <div>确定删除该部门吗？</div>
            <div style={{ color: token.colorTextTertiary }}>
              删除后，该部门若存在下级部门
              将一并删除，且数据无法恢复，清谨慎操作！
            </div>
          </>
        ),
        onOk: async () => {
          await departmentDelete({
            id: node.key as string,
          }).then((res) => {
            if (res.success) {
              msgSuccess('删除成功');
              departmentsReload();
            }
            return res;
          });
        },
      });
    }
  };

  const handleTreeNodeAdd = async (params: {
    parentId: React.Key;
    title: string;
  }) => {
    if (!params.parentId) {
      msgWarn('不能添加到最高层级外');
      return;
    }
    // 新增部门
    return departmentAdd({
      parentId: params.parentId as string,
      departmentName: params.title,
    }).then((res) => {
      if (res.success) {
        msgSuccess('新增成功');
        departmentsReload();
      }
      return res;
    });
  };

  const handleTreeSortChange = async (params: {
    key: Key;
    dragNode: TreeDataNodeWithParents;
    parentId?: Key;
    index?: number;
    sortedKeys?: Key[];
  }) => {
    if (!params.parentId) {
      msgWarn('不能拖拽到最高层级外');
      return;
    }
    // 排序部门
    return departmentSort({
      id: String(params.key),
      parentId: String(params.parentId),
      sortedIds: params.sortedKeys?.map((key) => Number(key)) ?? [],
    }).then((res) => {
      if (res.success) {
        msgSuccess('排序成功');
        departmentsReload();
      }
      return res;
    });
  };

  const handleUserEnable = async (ids: Array<RawValue>) => {
    return userEnable({ ids: ids.map((id) => id).join(',') });
  };

  const handleUserDisable = async (ids: Array<RawValue>) => {
    return userStop({ ids: ids.map((id) => id).join(',') });
  };

  const handleUserDelete = async (ids: Array<RawValue>) => {
    return userDelete({ ids: ids.map((id) => id).join(',') }).then((res) => {
      if (res.success && !res.data?.allFail) {
        // 刷新部门数据，更新其中的职员数量统计
        departmentsReload?.();
      }
      return res;
    });
  };

  const extraQuery = useMemo(
    () => ({
      id: selectedDepartment?.key,
    }),
    [selectedDepartment],
  );

  return {
    treeRef,
    tableRef,
    extraQuery,
    departments,
    departmentsFetchLoading,
    selectedDepartment,
    departmentsReload,
    setSelectedDepartment,
    handleTreeNodeSelect,
    handleTreeNodeChange,
    handleTreeNodeAdd,
    handleTreeSortChange,
    handleUserEnable,
    handleUserDisable,
    handleUserDelete,
    handleClickDelete,
  };
};
