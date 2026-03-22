import type {
  TreeDataNode,
  TreeDataNodeWithParents,
  TreeProps,
} from '@slt/base-ui';
import { msgSuccess } from '@slt/base-ui';
import type { Key } from 'react';

export const useRoleTreeActions = (props) => {
  const {
    roles,
    roleAdd,
    roleCopy,
    roleUpdate,
    roleSort,
    roleDelete,
    rolesReload,
  } = props;

  const handleTreeNodeChange = (params: {
    key: Key;
    value: string;
    node: TreeDataNodeWithParents;
    type: 'edit' | 'delete';
    treeData: TreeDataNodeWithParents[];
  }) => {
    if (params.type === 'edit') {
      // 编辑部门名称
      return roleUpdate({
        id: params.key as string,
        roleName: params.value,
      }).then((res) => {
        if (res.success) {
          msgSuccess('角色修改成功');
          rolesReload();
        }
        return res;
      });
    } else if (params.type === 'delete') {
      // 删除部门
      return roleDelete({
        id: params.key as string,
      }).then((res) => {
        if (res.success) {
          msgSuccess('角色删除成功');
          rolesReload();
        }
        return res;
      });
    }
  };

  const handleTreeNodeAdd = async (params: {
    parentId: React.Key;
    title: string;
  }) => {
    // 新增角色
    return roleAdd({
      roleName: params.title,
    }).then((res) => {
      if (res.success) {
        msgSuccess('角色新增成功');
        rolesReload();
      }

      return res;
    });
  };

  const handleCopyRole = async (params: {
    roleId: string;
    roleName: string;
  }) => {
    return roleCopy(params).then((res) => {
      if (res.success) {
        msgSuccess('角色复制成功');
        rolesReload();
      }
      return res;
    });
  };

  const handleDrop: TreeProps['onDrop'] = (info) => {
    const dropKey = info.node.key;
    const dragKey = info.dragNode.key;
    const dropPos = info.node.pos.split('-');
    const dropPosition =
      info.dropPosition - Number(dropPos[dropPos.length - 1]);

    const loop = (
      data: TreeDataNode[],
      key: React.Key,
      callback: (node: TreeDataNode, i: number, data: TreeDataNode[]) => void,
    ) => {
      for (let i = 0; i < data.length; i++) {
        if (data[i].key === key) {
          return callback(data[i], i, data);
        }
        if (data[i].children) {
          loop(data[i].children!, key, callback);
        }
      }
    };

    const data = [...roles];

    // Find dragObject
    let dragObj: TreeDataNode;
    loop(data, dragKey, (item, index, arr) => {
      arr.splice(index, 1);
      dragObj = item;
    });

    if (!info.dropToGap) {
      // Drop on the content
      loop(data, dropKey, (item) => {
        item.children = item.children || [];
        // where to insert. New item was inserted to the start of the array in this example, but can be anywhere
        item.children.unshift(dragObj);
      });
    } else {
      let ar: TreeDataNode[] = [];
      let i: number;
      loop(data, dropKey, (_item, index, arr) => {
        ar = arr;
        i = index;
      });
      if (dropPosition === -1) {
        // Drop on the top of the drop node
        ar.splice(i!, 0, dragObj!);
      } else {
        // Drop on the bottom of the drop node
        ar.splice(i! + 1, 0, dragObj!);
      }
    }

    return roleSort({
      ids: (data?.map((item) => item.key) ?? []).join(','),
    }).then((res) => {
      if (res.success) {
        msgSuccess('修改排序成功');
        rolesReload();
      }
      return res;
    });
  };

  return {
    handleTreeNodeChange,
    handleTreeNodeAdd,
    handleCopyRole,
    handleDrop,
  };
};
