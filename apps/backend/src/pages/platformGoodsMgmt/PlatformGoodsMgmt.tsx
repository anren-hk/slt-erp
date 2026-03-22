import { Flex, Tabs, type TabsProps } from '@slt/base-ui';
import { useCallback, useMemo, useState } from 'react';
import { ApprovalList } from './ApprovalList';
import { ShelvesList } from './ShelvesList';
import { OnlineStatusEnum } from './constants';
import { UnShelvesList } from './UnShelvesList';
import { createStyles } from 'antd-style';

const PlatformGoodsMgmt = () => {
  const { styles, cx } = useStyles();

  const [activeTab, setActiveTab] = useState<string>(
    OnlineStatusEnum['待审核'].toString(),
  );

  const onChange = useCallback((key: string) => {
    setActiveTab(key);
  }, []);

  const items: TabsProps['items'] = useMemo(() => {
    return [
      {
        key: OnlineStatusEnum['待审核'].toString(),
        label: '待审核',
        children: <ApprovalList onlineStatus={Number(activeTab)} />,
      },
      {
        key: OnlineStatusEnum['上架'].toString(),
        label: '已上架',
        children: <ShelvesList onlineStatus={Number(activeTab)} />,
      },
      {
        key: OnlineStatusEnum['下架'].toString(),
        label: '已下架',
        children: <UnShelvesList onlineStatus={Number(activeTab)} />,
      },
    ];
  }, [activeTab]);

  return (
    <Flex vertical className="h-full w-full">
      <Tabs
        className={cx(styles.tabs)}
        activeKey={activeTab}
        items={items}
        onChange={onChange}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ css, token, prefixCls }) => ({
  tabs: css`
    width: 100%;

    &.${prefixCls}-tabs {
      height: 100%;
      .${prefixCls}-tabs-nav-list {
        padding-left: ${token.paddingMD}px;
      }
      .${prefixCls}-tabs-nav {
        margin-bottom: 0;
        background-color: ${token.colorBgContainer};
      }
      .${prefixCls}-tabs-content {
        height: 100%;
        .${prefixCls}-tabs-tabpane {
          height: 100%;
        }
      }
    }
  `,
}));

export default PlatformGoodsMgmt;
