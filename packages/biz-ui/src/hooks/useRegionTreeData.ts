import { useQuery } from '@slt/net-query';
import { addressTreeData, type TreeDataDTO } from '@slt/services';
import { useMemo } from 'react';

export type RegionTreeOption = {
  value: string;
  label: string;
  disabled?: boolean;
  children?: RegionTreeOption[];
};

interface Options {
  /**
   * 返回数据层级
   * @description 默认返回省市区三级数据;1:省;2:市;3:区
   */
  level?: number;
  /**
   * 是否返回全国数据
   * @default false
   * @description 默认不返回全国数据
   */
  isTopNode?: boolean;
}

export const useRegionTreeData = (options?: Options) => {
  const { level = 3, isTopNode = false } = options || {};

  const { data, isLoading } = useQuery(addressTreeData(), {
    noExpiration: true,
  });

  const treeData = useMemo(() => {
    if (!data) {
      return [];
    }

    let result = data;

    // 如果不需要全国节点,过滤掉第一层
    if (!isTopNode) {
      result = data[0].children || [];
    }

    // 根据level截取层级
    const processLevel = (nodes: TreeDataDTO[]): RegionTreeOption[] => {
      if (!nodes) {
        return [];
      }

      return nodes.map((node) => {
        if (node.children) {
          return {
            value: node.key,
            label: node.title,
            children:
              node.level >= level ? undefined : processLevel(node.children),
          };
        }

        return {
          value: node.key,
          label: node.title,
        };
      });
    };

    return processLevel(result);
  }, [data, isTopNode, level]);

  return {
    isLoading,
    treeData,
  };
};
