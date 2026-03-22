import { useMutation, useQuery } from '@slt/net-query';
import {
  basicMaterialPackResourceFolders,
  resourceCapacityInfo,
} from '@slt/services';
import { atom, useAtom } from 'jotai';
import { useCallback, useEffect, useState } from 'react';
import { useMaterialTreeProvider } from './materialTreeProvider';
import { FolderOpenOutlined } from '@slt/base-ui';

interface DataNode {
  title: string;
  key: string;
  isLeaf?: boolean;
  children?: DataNode[];
  isLoaded?: boolean;
  icon?: React.ReactNode;
}

const useMaterialManagementTree = () => {
  const {
    selectedKeys,
    setSelectedKeys,
    treeData,
    setTreeData,
    breadcrumbData,
    setBreadcrumbData,
    setSearchKey,
    setIsSearchMode,
  } = useMaterialTreeProvider();

  // const [selectedKeys, setSelectedKeys] = useState(selectedKeysAtom);
  // const [treeData, setTreeData] = useState(treeDataAtom);
  // const [breadcrumbData, setBreadcrumbData] = useState(BreadcrumbDataAtom);
  const { mutate: mutateBasicMaterialPackResourceFolders } = useMutation(
    basicMaterialPackResourceFolders,
  );

  // console.log('resourceCapacityInfoData', resourceCapacityInfoData);

  const extractParentTitles = (node): { title: string; key: string }[] => {
    const titles: { title: string; key: string }[] = [];
    let currentParent = node.parent;
    while (currentParent) {
      titles.unshift({
        title: currentParent.title,
        key: currentParent.key,
      });
      currentParent = currentParent.parent;
    }
    return titles;
  };

  const onSelect = (selectedKeys: React.Key[], info: any) => {
    setSearchKey('');
    setIsSearchMode(false);
    setSelectedKeys(selectedKeys[0]);

    const selectedNode = info.node;
    const parentTitles = extractParentTitles(selectedNode);

    const titles = [
      ...parentTitles,
      {
        title: selectedNode.title,
        key: selectedNode.key,
      },
    ];

    if (!info.node.isLoaded) {
      onLoadData({ props: { eventKey: info.node.key } });
    }

    setBreadcrumbData(titles);
  };

  const findNodeByKey = (key: string, data: any[]): any | null => {
    for (const node of data) {
      if (node.key === key) {
        return node;
      }
      if (node.children) {
        const foundNode = findNodeByKey(key, node.children);
        if (foundNode) {
          return foundNode;
        }
      }
    }
    return null;
  };

  const onSelectBreadcrumb = (key: string) => {
    const node = findNodeByKey(key, treeData);

    if (node) {
      const parentTitles = extractParentTitles(node);

      const titles = [
        ...parentTitles,
        {
          title: node.title,
          key: node.key,
        },
      ];
      // 检查是否已经加载过子节点
      if (!node.isLoaded) {
        onLoadData({ props: { eventKey: node.key } });
      }

      setBreadcrumbData(titles);
      setSelectedKeys(key);
    }
  };

  const updateTreeData = (
    list: DataNode[],
    key: React.Key,
    children: DataNode[],
  ): DataNode[] =>
    list.map((node) => {
      if (node.key === key) {
        return {
          ...node,
          children,
          // : [...(node.children || []), ...children]
        };
      }
      if (node.children) {
        return {
          ...node,
          children: updateTreeData(node.children, key, children),
        };
      }
      return node;
    });

  const addFolderUpdateTree = (newFolder, dirResCode) => {
    setTreeData((prevTreeData) => {
      const updatedTreeData = updateTreeData(prevTreeData, dirResCode, [
        newFolder,
      ]);

      // 找到父节点并更新其 isLeaf 属性
      const parentNode = findNodeByKey(dirResCode, updatedTreeData);
      if (parentNode) {
        parentNode.isLeaf = false;
      }

      return updatedTreeData;
    });
  };

  const deleteNode = (key: string) => {
    setTreeData((prevTreeData) => {
      const recursiveDelete = (
        nodes: DataNode[],
        targetKey: string,
      ): DataNode[] => {
        return nodes
          .filter((node) => node.key !== targetKey)
          .map((node) => ({
            ...node,
            children: node.children
              ? recursiveDelete(node.children, targetKey)
              : [],
          }));
      };

      const updatedTree = recursiveDelete(prevTreeData, key);

      const updateParentStatus = (nodes: DataNode[]): DataNode[] => {
        return nodes.map((node) => {
          const hasChildren = node.children && node.children.length > 0;
          return {
            ...node,
            isLeaf: !hasChildren,
            children: node.children ? updateParentStatus(node.children) : [],
          };
        });
      };

      return updateParentStatus(updatedTree);
    });
  };

  const renameTreeNode = useCallback((key: string, newTitle: string) => {
    setTreeData((prev) => {
      const updateNode = (nodes: DataNode[]): DataNode[] =>
        nodes.map((node) => ({
          ...node,
          title: node.key === key ? newTitle : node.title,
          children: node.children ? updateNode(node.children) : [],
        }));
      return updateNode(prev);
    });
  }, []);

  const transformData = (data: any[]): DataNode[] => {
    return data?.map((item) => ({
      ...item,
      title: item.name,
      key: item.id,
      isLeaf: !item.hasSubFolder,
    }));
  };

  const onLoadData = (treeNode: any) => {
    return new Promise((resolve) => {
      const dirId = treeNode.props.eventKey;
      mutateBasicMaterialPackResourceFolders(dirId).then(
        ({ data: treeData }) => {
          setTreeData((prevTreeData) => {
            const updatedTreeData = updateTreeData(
              prevTreeData,
              dirId,
              transformData(treeData),
            );

            const addParentReferences = (data: any[], parent?: any) => {
              data.forEach((node) => {
                node.parent = parent;
                if (node.children) {
                  addParentReferences(node.children, node);
                }
              });
            };

            const setLoadedFlag = (data: any[], key: string) => {
              data.forEach((node) => {
                if (node.key === key) {
                  node.isLoaded = true;
                }
                if (node.children) {
                  setLoadedFlag(node.children, key);
                }
              });
            };

            setLoadedFlag(updatedTreeData, dirId);

            addParentReferences(updatedTreeData);

            return updatedTreeData;
          });
          resolve();
        },
      );
    });
  };

  return {
    selectedKeys,
    treeData,
    breadcrumbData,
    onSelect,
    setSelectedKeys,
    onSelectBreadcrumb,

    onLoadData,

    addFolderUpdateTree,
    deleteNode,
    renameTreeNode,
  };
};

export default useMaterialManagementTree;
