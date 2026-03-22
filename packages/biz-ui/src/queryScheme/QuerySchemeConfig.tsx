import { useMemo } from 'react';
import { useBoolean } from 'ahooks';
import { createStyles } from 'antd-style';
import {
  Button,
  Checkbox,
  CloseOutlined,
  Flex,
  Popover,
  SyncOutlined,
  SysTooltip,
  TypographyV2,
  usePageContext,
} from '@slt/base-ui';
import { genTabContainerId } from '@slt/utils';
import { GroupTitle } from './components/GroupTitle';
import { MyQuerySchemeList } from './components/MyQuerySchemeList';
import { ShareQuerySchemeList } from './components/ShareQuerySchemeList';
import { useQuerySchemeContext } from './hooks/useQuerySchemeContext';
import { QuerySchemeType } from './constants';

/**查询方案配置 */
export const QuerySchemeConfig = () => {
  const { mySchemeList, onRefreshMyScheme, onRefreshShareScheme } =
    useQuerySchemeContext();
  const [visible, { setTrue: onOpen, setFalse: onClose }] = useBoolean(false);
  const { styles } = useStyles();

  const { id: pageId } = usePageContext();
  const tabContainerId = genTabContainerId(pageId);

  /**系统查询方案list */
  const systemQuerySchemeList = useMemo(() => {
    return mySchemeList?.filter(
      (item) =>
        (item.systemFlag as QuerySchemeType) === QuerySchemeType.系统查询方案,
    );
  }, [mySchemeList]);

  const popoverTitle = useMemo(() => {
    return (
      <Flex justify="space-between" align="center" className="pb-xs">
        <Flex className="text-lg font-[500]">查询方案管理</Flex>
        <CloseOutlined className="cursor-pointer text-base" onClick={onClose} />
      </Flex>
    );
  }, [onClose]);

  const popoverContent = useMemo(() => {
    return (
      <Flex vertical className="w-[300px]">
        <Flex
          className="overflow-y-auto px-sm pb-sm"
          style={{ maxHeight: 'calc(100vh - 258px)' }}
          vertical
        >
          <GroupTitle title="系统查询方案" />
          <Flex vertical gap={8} className="px-sm pb-base">
            {systemQuerySchemeList.map((item) => (
              <Checkbox checked disabled key={item.id}>
                {item.schemeName}
              </Checkbox>
            ))}
          </Flex>
          <GroupTitle
            title={
              <>
                我的查询方案
                <SysTooltip title="未勾选代表不显示该方案" />
              </>
            }
          >
            <SyncOutlined
              className="cursor-pointer text-base text-primary"
              title="刷新我的查询方案"
              onClick={onRefreshMyScheme}
            />
          </GroupTitle>
          <MyQuerySchemeList />
          <GroupTitle title="共享查询方案">
            <SyncOutlined
              className="cursor-pointer text-base text-primary"
              title="刷新共享查询方案"
              onClick={onRefreshShareScheme}
            />
          </GroupTitle>
          <ShareQuerySchemeList />
        </Flex>
        <Flex justify="end" className="border-t py-sm pr-lg">
          <Button onClick={onClose}>关闭</Button>
        </Flex>
      </Flex>
    );
  }, [onClose, onRefreshMyScheme, onRefreshShareScheme, systemQuerySchemeList]);

  return (
    <Popover
      open={visible}
      title={popoverTitle}
      content={popoverContent}
      trigger="click"
      placement="rightBottom"
      classNames={{ root: styles.popover_custom }}
      zIndex={999}
      align={{
        offset: [-309, 48],
      }}
      getPopupContainer={() =>
        document.getElementById(tabContainerId as string) as HTMLElement
      }
    >
      <TypographyV2.Link onClick={onOpen} className="text-sm">
        查询方案管理
      </TypographyV2.Link>
    </Popover>
  );
};

const useStyles = createStyles(({ css }) => ({
  popover_custom: css`
    &::before {
      content: '';
      width: 300px;
      height: calc(100vh - 80px);
      position: absolute;
      bottom: 0;
      background: rgba(0, 0, 0, 0.2);
    }
    .ant-popover-title {
      padding: 12px 12px 0 12px;
      margin-bottom: 12px;
      border-bottom: 1px solid #f0f0f0;
    }
    .ant-popover-inner {
      padding: 0;
      border-radius: 6px;
    }
    .ant-popover-arrow {
      display: none;
    }
  `,
}));
