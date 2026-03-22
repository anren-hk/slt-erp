import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Flex, Tooltip } from 'antd';
import { createStyles } from 'antd-style';
import { Fragment, useMemo, useRef, type ReactNode } from 'react';
import { useHover } from 'usehooks-ts';
import { Button } from '../../button/Button';
import { Condition } from '../../condition/Condition';
import type { AuthId } from '../../hooks/useAuthProps';
import type { TreeDataNodeWithParents } from '../types';

type TitleNodeProps = {
  nodeData: TreeDataNodeWithParents;
  searchValue?: string;
  renderTitleStr?: (
    nodeData: TreeDataNodeWithParents,
    title: ReactNode,
  ) => ReactNode;
  onClickEdit: (nodeData: TreeDataNodeWithParents) => void;
  onClickDelete: (nodeData: TreeDataNodeWithParents) => void;
  showEdit: boolean;
  showDelete: boolean;
  renderExtraActions?: (nodeData: TreeDataNodeWithParents) => ReactNode;
  actionAuthId?: {
    edit?: AuthId;
    delete?: AuthId;
  };
};

export const TitleNode = (props: TitleNodeProps) => {
  const {
    nodeData,
    searchValue,
    renderTitleStr,
    onClickEdit: onClickEditProps,
    onClickDelete: onClickDeleteProps,
    showEdit,
    showDelete,
    renderExtraActions,
    actionAuthId,
  } = props;

  const titleNodeRef = useRef<HTMLDivElement>(null);

  const hover = useHover(titleNodeRef);

  const isTop = nodeData.key === '-1';

  const isNotClassified = nodeData.key === '-2';

  const { styles, cx } = useStyle();

  const onClickEdit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onClickEditProps(nodeData);
  };

  const onClickDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onClickDeleteProps(nodeData);
  };

  const title = useMemo(
    () =>
      searchValue
        ? (nodeData.title as string)
            .split(new RegExp(`(${searchValue})`, 'gi'))
            .map((part, index) =>
              part.toLowerCase() === searchValue.toLowerCase() ? (
                <span key={index} className="!text-primary">
                  {part}
                </span>
              ) : (
                <Fragment key={index}>{part}</Fragment>
              ),
            )
        : (nodeData.title as ReactNode),
    [nodeData.title, searchValue],
  );

  return (
    <Flex
      ref={titleNodeRef}
      justify="center"
      align="center"
      className={styles.hoverContainer}
    >
      <Flex flex={1} className="overflow-hidden">
        <div className="truncate">
          {renderTitleStr ? renderTitleStr(nodeData, title) : title}
        </div>
      </Flex>
      <Condition
        visible={
          hover && !isTop && !isNotClassified
            ? showEdit || showDelete || !!renderExtraActions
            : false
        }
      >
        <div className={styles.hiddenSpace}>
          <Condition visible={nodeData.showEdit ?? showEdit}>
            <Tooltip title="编辑">
              <Button
                authId={actionAuthId?.edit}
                icon={<EditOutlined />}
                size="small"
                type="text"
                onClick={onClickEdit}
                className="hover:!text-primary"
              />
            </Tooltip>
          </Condition>
          <Condition visible={nodeData.showDelete ?? showDelete}>
            <Tooltip title="删除">
              <Button
                authId={actionAuthId?.delete}
                icon={<DeleteOutlined />}
                size="small"
                type="text"
                onClick={onClickDelete}
                className="hover:!text-primary"
              />
            </Tooltip>
          </Condition>
          {renderExtraActions?.(nodeData)}
        </div>
      </Condition>
    </Flex>
  );
};

const useStyle = createStyles(({ token, css, cx }) => {
  const hiddenSpace = cx(css`
    display: none;
  `);

  return {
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
  };
});
