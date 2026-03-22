import type { ReactNode } from 'react';
import type {
  RenderListConfigType,
  TypographyListChildrenType,
  TypographyListProps,
  TypographyListUIProps,
} from './List.types';
import {
  defaultIndexMarginRight,
  defaultIndexNodeWidthConfig,
  defaultOrderedIndexNodeList,
  defaultUnorderedIndexNodeList,
  singleDigitWidth,
} from './constants';

export const useList = (props: TypographyListProps): TypographyListUIProps => {
  const { listType = 'bullet', dataSource = [] } = props;

  // 计算索引宽度，索引宽度根据dataSource的长度计算
  const digitLength = String(dataSource.length).length;
  const indexWidth =
    listType === 'ordered'
      ? defaultIndexNodeWidthConfig[digitLength - 1] || singleDigitWidth
      : singleDigitWidth;

  // 渲染节点的时候，全部平铺渲染，避免嵌套
  const renderListConfig: RenderListConfigType[] = [];

  const generateIndexNode = (args: {
    levelFormArgs: number;
    index: number;
  }): ReactNode => {
    const { levelFormArgs, index } = args;

    if (listType === 'bullet') {
      const bulletNodeIndex =
        levelFormArgs % defaultUnorderedIndexNodeList.length;

      return defaultUnorderedIndexNodeList[bulletNodeIndex];
    }

    const orderedNodeIndex = levelFormArgs % defaultOrderedIndexNodeList.length;
    const { generateUtils } =
      defaultOrderedIndexNodeList[orderedNodeIndex] || {};
    const addOneIndex = index + 1;
    const indexed = generateUtils?.(addOneIndex) ?? addOneIndex;
    return `${indexed}.`;
  };

  const getGenerateListTreeData = (args: {
    list: TypographyListChildrenType;
    levelFormArgs: number;
    /** 父级别索引宽度 */
    parentsIndexedNodeWidth?: number;
  }) => {
    const { list, levelFormArgs, parentsIndexedNodeWidth = indexWidth } = args;
    const level = levelFormArgs + 1;
    // 当前索引宽度 = 父索引宽度 + 索引宽度
    const indexedNodeWidth = parentsIndexedNodeWidth + indexWidth;

    list.forEach((item, index) => {
      // 判断是否是数组
      if (Array.isArray(item)) {
        getGenerateListTreeData({
          list: item,
          levelFormArgs: level,
          // 这里需要加上右边距,因为父节点宽度需要加上右边距才是最终的宽度
          parentsIndexedNodeWidth: indexedNodeWidth + defaultIndexMarginRight,
        });

        return;
      }

      const indexedNode = generateIndexNode({ levelFormArgs, index });

      renderListConfig.push({
        indexedNode,
        indexedNodeWidth,
        contentNode: item,
        key: `${level}-${index}`,
      });
    });
  };

  getGenerateListTreeData({ list: dataSource, levelFormArgs: 0 });

  return {
    ...props,
    renderListConfig,
  };
};
