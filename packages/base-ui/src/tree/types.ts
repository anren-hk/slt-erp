import type { CommonRecord } from '@slt/base-utils';
import type {
  TreeProps as AntdTreeProps,
  ModalFuncProps,
  TreeDataNode,
} from 'antd';
import type { Key } from 'react';
import type { AuthId } from '../hooks/useAuthProps';

export type TreeProps = {
  treeRef?: React.RefObject<{
    setCurrentSelectNodes: (
      nodes: TreeDataNodeWithParents[] | undefined,
    ) => void;
  }>;
  /** 容器的宽度，默认为100% */
  containerWidth?: number | string;
  /** 树的搜索框的placeholder */
  searchPlaceholder?: string;
  /**
   * 是否默认选中第一个节点
   * @default true
   */
  isDefaultSelectFirstKey?: boolean;
  /** 是否展示搜索 */
  showSearch?: boolean;
  /** 是否展示添加按钮 */
  showAdd?: boolean;
  /** 是否展示编辑 */
  showEdit?: boolean;
  /** 是否展示删除  */
  showDelete?: boolean;
  /** 树节点发生变化，包括编辑、删除 */
  onTreeNodeChange?: (params: {
    key: Key;
    value?: string;
    node: TreeDataNodeWithParents;
    type: 'edit' | 'delete';
  }) => Promise<boolean>;
  /** 添加树节点 */
  onTreeNodeAdd?: (params: {
    parentId?: React.Key;
    title: string;
  }) => Promise<boolean>;
  /** 树排序发生变化 */
  onTreeSortChange?: (params: {
    key: Key;
    dragNode: TreeDataNodeWithParents;
    targetNode: TreeDataNodeWithParents;
    parentId?: Key;
    index?: number;
    sortedKeys?: Key[];
  }) => Promise<boolean>;
  /** 业务使用时候的名称，比如分类，部门等，默认是'分类' */
  bizLabel?: string;
  /** 树loading */
  treeLoading?: boolean;
  /**自定义搜索 */
  onSearch?: (value?: string) => void;
  renderExtraActions?: (node: TreeDataNodeWithParents) => React.ReactNode;
  /**
   * 根节点的key，默认为'-1'
   */
  rootKey?: string;
  /**
   * 树最深层级
   * @default 4
   */
  depth?: number;
  /**
   * 是否展示树添加弹窗中层级选择Radio
   * @default true
   */
  showAddLevelRadio?: boolean;
  /** 新建标签最大字数 */
  maxLabelLength?: number;
  /** 自定义节点名称 */
  renderTitleStr?: (
    node: TreeDataNodeWithParents,
    curStr: React.ReactNode,
  ) => React.ReactNode;
  /** 删除确认 */
  deleteConfirm?: ModalFuncProps;
  actionAuthId?: {
    add?: AuthId;
    edit?: AuthId;
    delete?: AuthId;
  };
  /** 树顶部容器样式 */
  topContainerClassName?: string;
} & AntdTreeProps;

export type TreeDataNodeWithParents = TreeDataNode & {
  parent?: TreeDataNodeWithParents;
} & CommonRecord;
