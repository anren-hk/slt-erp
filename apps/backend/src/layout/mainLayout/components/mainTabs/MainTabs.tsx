import { useMainTabs } from './useMainTabs';
import type { MenuProps } from '@slt/base-ui';
import { CloseOutlined, Dropdown, Tabs } from '@slt/base-ui';
import { useStyles } from './MainTabs.style';

export const MainTabs = () => {
  const { styles, cx } = useStyles();
  const {
    activeId,
    tabs,
    isLastAndHome,
    onChange,
    onCloseTab,
    handleMenuClick,
  } = useMainTabs();

  const renderMenus = (tab: MainTab) => {
    // const { isFixTab } = tab;
    const items: MenuProps['items'] = [
      {
        label: '刷新',
        key: 'refresh',
      },
      // {
      //   label: `${isFixTab ? '取消' : ''}固定`,
      //   key: 'fixTab',
      // },
      {
        label: '关闭',
        key: 'close',
      },
      {
        label: '关闭其他',
        key: 'closeOthers',
      },
      {
        label: '关闭右侧',
        key: 'closeRight',
      },
    ];
    return items;
  };

  const renderTabTitle = (tab: MainTab) => {
    return (
      <Dropdown
        key={tab.id}
        menu={{
          items: renderMenus(tab),
          onClick: (e) => handleMenuClick(tab, e),
        }}
        trigger={['contextMenu']}
      >
        <div
          className={cx(
            styles.tabs_items,
            activeId === tab.id ? styles.tabs_items_active : '',
          )}
        >
          <span className={styles.tabs_items_hover_color}>{tab.name}</span>
          {!isLastAndHome ? (
            <span
              className={cx(
                styles.tabs_items_close,
                activeId === tab.id ? styles.tabs_items_close_visible : '',
              )}
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab);
              }}
            >
              <CloseOutlined className={styles.tabs_items_icon} />
            </span>
          ) : null}
        </div>
      </Dropdown>
    );
  };

  return (
    <div className={styles.main_tabs}>
      <Tabs
        destroyInactiveTabPane
        activeKey={`${activeId}`}
        onChange={onChange}
        items={tabs.map((tab) => {
          return {
            label: renderTabTitle(tab),
            key: `${tab.id}`,
          };
        })}
      />
    </div>
  );
};
