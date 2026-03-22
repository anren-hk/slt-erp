import {
  Flex,
  Tabs,
  Tree,
  VerticalSplitPane,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { useEffect, useRef, useState } from 'react';
import { CombinationGoodsList } from './components/combinationGoodsList/CombinationGoodsList';
import { useTreeData } from './hooks/useTreeData';
import { useTabSearch } from '@/store/system';

const CombinationGoods = () => {
  const [activeKey, setActiveKey] = useState<string>('ownCombination');

  const { tabSearch } = useTabSearch<{
    distributionType?: number;
    goodsCode?: string;
  }>();

  useEffect(() => {
    if (tabSearch?.distributionType) {
      const { distributionType } = tabSearch;
      if (distributionType === 1) {
        setActiveKey('ownCombination');
      } else {
        setActiveKey('distributionCombination');
      }
    }
  }, [tabSearch]);

  const treeRef = useRef<{
    setCurrentSelectNodes: (nodes?: TreeDataNodeWithParents[]) => void;
  }>(null);

  const {
    treeData,
    selectedNode,
    treeLoading,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
  } = useTreeData(treeRef);

  const { styles } = useStyles();

  return (
    <VerticalSplitPane
      config={{
        minSize: 220,
      }}
      leftContext={
        <Tree
          treeRef={treeRef}
          treeData={treeData}
          showSearch
          showAdd
          showDelete
          showEdit
          treeLoading={treeLoading}
          onTreeNodeChange={onTreeNodeChange}
          onTreeSortChange={onTreeSortChange}
          onTreeNodeAdd={onTreeNodeAdd}
          onSelect={onSelectTreeNode}
          maxLabelLength={20}
          deleteConfirm={{
            content: '确定要删除该分类吗？',
          }}
          searchPlaceholder="请输入分类名称定位"
        />
      }
      rightContext={
        <Flex className="h-full w-full overflow-hidden">
          <Tabs
            className={styles.tabs}
            activeKey={activeKey}
            onChange={setActiveKey}
            items={[
              {
                key: 'ownCombination',
                label: '自有组合',
                children: (
                  <CombinationGoodsList
                    activeKey={activeKey}
                    selectedNode={selectedNode}
                    tableId="ownCombination"
                    goodsCode={tabSearch?.goodsCode}
                  />
                ),
              },
              {
                key: 'distributionCombination',
                label: '分销组合',
                children: (
                  <CombinationGoodsList
                    activeKey={activeKey}
                    selectedNode={selectedNode}
                    tableId="distributionCombination"
                    goodsCode={tabSearch?.goodsCode}
                  />
                ),
              },
            ]}
          />
        </Flex>
      }
    />
  );
};

const useStyles = createStyles(({ css, token }) => ({
  tabs: css`
    width: 100%;
    background-color: ${token.colorWhite};
    .ant-tabs-nav-list {
      padding-left: ${token.paddingMD}px;
    }
    .ant-tabs-content {
      height: 100%;
      overflow: hidden;
    }
    .ant-tabs-tabpane {
      height: 100%;
      overflow: hidden;
    }
  `,
}));

export default CombinationGoods;
