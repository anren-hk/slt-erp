import type { Key } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryAddressTreeDataParams, TreeDataDTO } from '@slt/services';
import { queryAddressTreeData } from '@slt/services';

export const useAddressList = () => {
  const [treeData, setTreeData] = useState<TreeDataDTO[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<Key[]>([]);
  const [loadedKeys, setLoadedKeys] = useState<Key[]>([]);
  const [selectedNodeName, setSelectedNodeName] = useState('');

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  useEffect(() => {
    getParentTreeData();
  }, []);

  const updateTreeData = useCallback(
    (
      list: TreeDataDTO[],
      key: string,
      children: TreeDataDTO[],
    ): TreeDataDTO[] =>
      list.map((node) => {
        if (node.key === key) {
          return {
            ...node,
            children,
          };
        }
        if (node.children) {
          return {
            ...node,
            children: updateTreeData(node.children, key, children),
          };
        }
        return node;
      }),
    [],
  );

  const queryTreeData = useCallback(
    async (params?: QueryAddressTreeDataParams) => {
      return new Promise<TreeDataDTO[]>((resolve) => {
        queryAddressTreeData(params).then((res) => {
          resolve(res?.data || []);
        });
      });
    },
    [],
  );

  const getParentTreeData = useCallback(async () => {
    const res = await queryTreeData();
    if (res?.length) {
      const { key, title } = res[0] as TreeDataDTO;
      setSelectedKeys([key]);
      setExpandedKeys([key]);
      setSelectedNodeName(title);
      setTreeData(res);
    }
  }, [queryTreeData]);

  const onLoadTreeData = useCallback(
    async (node: any) => {
      const { key, children } = node;
      return new Promise<void>((resolve) => {
        if (children) {
          resolve();
          return;
        }

        if (key) {
          queryTreeData({ nodeId: key }).then((res) => {
            if (res?.length) {
              const newList = res.map((item) => {
                const result = { ...item };
                if (item.level === 3) {
                  //树节点只展示到区县一级
                  result.isLeaf = true;
                }
                return result;
              });
              const newTreeData = updateTreeData(treeData, key, newList);
              setTreeData(newTreeData);
            } else {
              const newExpandedKeys = expandedKeys.filter(
                (item) => item !== key,
              );
              setExpandedKeys(newExpandedKeys);
            }

            resolve();
          });
        }
      });
    },
    [expandedKeys, queryTreeData, treeData, updateTreeData],
  );

  const onTreeSelect = (selectedKeys: Key[], values: any) => {
    const { node, selected } = values;
    if (selected) {
      setSelectedNodeName(node?.title);
      setSelectedKeys(selectedKeys);
      setTimeout(() => {
        onReload();
      });
    }
  };

  const onTreeExpand = (expandedKeys: Key[]) => {
    setExpandedKeys(expandedKeys);
    setLoadedKeys([...loadedKeys, ...expandedKeys]);
  };

  const onReset = useCallback(() => {
    setSelectedKeys([]);
    setExpandedKeys([]);
    setSelectedNodeName('');
    setTreeData([]);
    setLoadedKeys([]);
  }, []);

  const onTreeSearch = useCallback(
    async (addressName?: string) => {
      const res = await queryTreeData({ addressName });
      if (res?.length) {
        const { key, title } = res[0] as TreeDataDTO;
        /**搜索只显示第一级 */
        const newList = res?.map((item) => {
          return {
            isLeaf: addressName ? true : false,
            ...item,
          };
        });
        const expandedKeys = addressName ? [] : [key];
        setExpandedKeys(expandedKeys);
        setSelectedKeys([key]);
        setSelectedNodeName(title);
        setTreeData(newList);
        setLoadedKeys([]);
      } else {
        onReset();
      }
    },
    [onReset, queryTreeData],
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  return {
    tableRef,
    loadedKeys,
    treeData,
    expandedKeys,
    selectedKeys,
    selectedNodeName,
    onTreeSelect,
    onLoadTreeData,
    onTreeExpand,
    onTreeSearch,
    onReload,
  };
};
