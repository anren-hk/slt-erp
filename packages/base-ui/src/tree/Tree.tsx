import { CaretDownOutlined } from '@ant-design/icons';
import { Tree as AntdTree, Flex, Input, Spin } from 'antd';
import { createStyles } from 'antd-style';
import { isEmpty } from 'lodash-es';
import type { Key, ReactNode } from 'react';
import { useCallback, useEffect, useImperativeHandle } from 'react';
import { Condition } from '../condition/Condition';
import { useAuthProps } from '../hooks/useAuthProps';
import { InputEditModal } from '../inputEditModal/InputEditModal';
import { Modal } from '../modal/antdModal/Modal';
import { AddTreeNodeButton } from './components/AddTreeNodeButton';
import { TitleNode } from './components/TitleNode';
import { useTreeDataWithParents } from './hooks/useTreeDataWithParents';
import { useTreeNodeOperation } from './hooks/useTreeNodeOperation';
import { useTreeWidth } from './hooks/useTreeWidth';
import type { TreeDataNodeWithParents, TreeProps } from './types';

export const Tree = (props: TreeProps) => {
  const {
    isDefaultSelectFirstKey = true,
    actionAuthId,
    treeRef,
    treeData,
    containerWidth = '100%',
    className,
    blockNode = true,
    draggable = { icon: false },
    searchPlaceholder = '请输入类别名称定位',
    showSearch = false,
    showAdd = false,
    showEdit = false,
    showDelete = false,
    bizLabel = '分类',
    rootKey,
    depth = 4,
    treeLoading,
    showAddLevelRadio = true,
    maxLabelLength = 50,
    deleteConfirm,
    topContainerClassName,
    onSelect: onSelectFromProps,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSearch,
    renderExtraActions,
    renderTitleStr,
    ...rest
  } = props;

  const editAuthProps = useAuthProps({ authId: actionAuthId?.edit });

  const { styles, cx } = useStyle();

  const { width } = useTreeWidth({ defaultWidth: containerWidth });

  const { treeDataWithParents } = useTreeDataWithParents(treeData ?? []);

  const {
    currentEditNode,
    editModalOpen,
    currentSelectNodes,
    currentSelectKeys,
    onClickEdit: onClickEditFromHooks,
    expandedKeys,
    autoExpandParent,
    searchValue,
    setCurrentSelectNodes,
    onExpand,
    onSearchChange,
    onSelect,
    onCloseEditModal,
    onConfirmEditModal,
    onDrop,
  } = useTreeNodeOperation({
    treeData: treeDataWithParents,
    onTreeNodeChange,
    onTreeSortChange,
    onSelectFromProps,
    onSearch,
  });

  useEffect(() => {
    if (
      isDefaultSelectFirstKey &&
      treeDataWithParents?.length &&
      isEmpty(currentSelectNodes)
    ) {
      setCurrentSelectNodes([treeDataWithParents[0]]);
    }
  }, [
    currentSelectNodes,
    isDefaultSelectFirstKey,
    setCurrentSelectNodes,
    treeDataWithParents,
  ]);

  const handleExpandOnAdd = useCallback(
    (expandId: Key) => {
      if (expandedKeys.includes(expandId)) {
        return;
      } else {
        onExpand([...expandedKeys, expandId]);
      }
    },
    [expandedKeys, onExpand],
  );

  useImperativeHandle(treeRef, () => ({
    setCurrentSelectNodes,
  }));

  const handleClickDelete = useCallback(
    (node: TreeDataNodeWithParents) => {
      const { content } = deleteConfirm ?? {};

      const contentNode: ReactNode =
        content === undefined ? (
          <Flex vertical>
            <div>确定删除该{bizLabel}吗？</div>
            {showAddLevelRadio ? (
              <div className={styles.tertiaryTips}>
                删除后，该{bizLabel}若存在下级{bizLabel}
                将一并删除，且数据无法恢复，清谨慎操作
              </div>
            ) : (
              <div className={styles.tertiaryTips}>删除后，数据无法恢复</div>
            )}
          </Flex>
        ) : (
          content
        );

      Modal.confirm({
        title: '温馨提示',
        content: contentNode,
        onOk: async () => {
          await onTreeNodeChange?.({
            key: node.key,
            node,
            type: 'delete',
          });
        },
      });
    },
    [
      bizLabel,
      deleteConfirm,
      onTreeNodeChange,
      showAddLevelRadio,
      styles.tertiaryTips,
    ],
  );

  const titleRender = useCallback(
    (nodeData: TreeDataNodeWithParents) => {
      return (
        <TitleNode
          nodeData={nodeData}
          searchValue={searchValue}
          renderTitleStr={renderTitleStr}
          onClickEdit={onClickEditFromHooks}
          onClickDelete={handleClickDelete}
          showEdit={showEdit}
          showDelete={showDelete}
          renderExtraActions={renderExtraActions}
          actionAuthId={actionAuthId}
        />
      );
    },
    [
      actionAuthId,
      handleClickDelete,
      onClickEditFromHooks,
      renderExtraActions,
      renderTitleStr,
      searchValue,
      showDelete,
      showEdit,
    ],
  );

  return (
    <Flex
      style={{ width }}
      className={styles.flexContainer}
      gap="small"
      vertical
    >
      <Condition visible={showSearch || showAdd}>
        <Flex
          gap="small"
          className={cx(styles.topContainer, topContainerClassName)}
        >
          <Condition visible={showSearch}>
            <Input.Search
              placeholder={searchPlaceholder}
              onSearch={onSearchChange}
            />
          </Condition>
          <Condition visible={showAdd}>
            <AddTreeNodeButton
              authId={actionAuthId?.add}
              rootKey={rootKey}
              depth={depth}
              onTreeNodeAdd={onTreeNodeAdd}
              label={bizLabel}
              currentSelectNodes={currentSelectNodes}
              treeData={treeData}
              showAddLevelRadio={showAddLevelRadio}
              maxLabelLength={maxLabelLength}
              handleExpandOnAdd={handleExpandOnAdd}
            />
          </Condition>
        </Flex>
      </Condition>
      <Spin spinning={treeLoading}>
        <AntdTree
          blockNode={blockNode}
          className={cx(
            styles.treeContainer,
            draggable ? styles.treeNodeContentWrapperCanDrag : '',
            className,
          )}
          // 有编辑权限才能拖拽
          draggable={editAuthProps.hasAuth ? draggable : false}
          titleRender={titleRender}
          onDrop={onDrop}
          onSelect={onSelect}
          selectedKeys={currentSelectKeys}
          treeData={treeDataWithParents}
          expandedKeys={expandedKeys}
          autoExpandParent={autoExpandParent}
          onExpand={onExpand}
          virtual
          switcherIcon={
            <Flex className="h-[24px] w-[24px]">
              <CaretDownOutlined />
            </Flex>
          }
          {...rest}
        />
      </Spin>
      <InputEditModal
        title={`编辑${bizLabel}`}
        formItemProps={{
          required: true,
          rules: [
            {
              required: true,
              message: `${bizLabel}名称不能为空`,
            },
          ],
          label: `${bizLabel}名称`,
          name: 'name',
          colon: false,
        }}
        open={editModalOpen}
        defaultValue={currentEditNode?.title?.toString()}
        onCloseModal={onCloseEditModal}
        onConfirmModal={onConfirmEditModal}
        maxLabelLength={maxLabelLength}
      />
    </Flex>
  );
};

const useStyle = createStyles(({ token, css, cx }) => {
  const hiddenSpace = cx(css`
    display: none;
  `);

  return {
    flexContainer: css`
      height: 100%;
      overflow: hidden;
      background: ${token.colorWhite};
      .ant-spin-nested-loading {
        height: 100%;
        overflow: hidden;
        .ant-spin-container {
          padding: 0 ${token.paddingSM}px;
          height: 100%;
          overflow: auto;
        }
      }
    `,
    topContainer: {
      background: token.colorWhite,
      padding: `${token.paddingSM}px ${token.paddingSM}px 0`,
    },
    treeContainer: css`
      padding-top: 1px;
      width: 100%;
      background-color: transparent;
      .ant-tree-switcher {
        margin-top: 2px;
      }

      .ant-tree-treenode {
        overflow: hidden;

        .ant-tree-node-content-wrapper {
          overflow: hidden;

          .ant-tree-title {
            overflow: hidden;
          }
        }
      }
      // tree组件 virtual list时，滚动条样式修改
      .ant-tree-list-scrollbar-vertical {
        visibility: visible !important;
      }
      // 滚动条颜色
      .ant-tree-list-scrollbar-thumb {
        background-color: rgb(217, 217, 217) !important;
      }
    `,
    treeNodeContentWrapperCanDrag: css`
      .ant-tree-node-content-wrapper {
        margin: 1px;
      }
    `,
    hoverContainer: css`
      overflow: hidden;
      &:hover {
        .${hiddenSpace} {
          display: flex;
          gap: 2px;
        }
      }
    `,
    treeNodeTitleText: {
      padding: token.paddingXXS,
    },
    hiddenSpace,
    tertiaryTips: {
      color: token.colorTextTertiary,
    },
  };
});
