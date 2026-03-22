import { useCallback, useMemo } from 'react';
import { isNil } from 'lodash-es';
import { createStyles } from 'antd-style';
import { Dropdown, Flex, Tabs, TypographyV2 } from '@slt/base-ui';
import type { QuerySchemeListDTO } from '@slt/services';
import type { QuerySchemeTabsProps } from './types';
import { TabTypeEnum } from './constants';

/**查询方案标签页 */
export const QuerySchemeTabs = (props: QuerySchemeTabsProps) => {
  const {
    tabList,
    activeKey,
    dropdownActiveKey,
    currentCount,
    onTabChange,
    onDropdownChange,
  } = props;
  const { styles } = useStyles();

  /**过滤掉隐藏的查询方案 */
  const showTabList = useMemo(() => {
    return tabList.filter((item) => !!item.showFlag);
  }, [tabList]);

  const handleTabChange = useCallback(
    (id: string) => {
      const result = showTabList.find(
        (item) => item.id === id,
      ) as QuerySchemeListDTO;
      onTabChange(id, result);
    },
    [onTabChange, showTabList],
  );

  const renderTabTitle = useCallback(
    (item: QuerySchemeListDTO) => {
      const { id, tabType, schemeName, statisticsCount = 0 } = item;
      const count =
        activeKey &&
        currentCount &&
        id === activeKey &&
        !isNil(currentCount?.[activeKey])
          ? currentCount?.[activeKey]
          : statisticsCount;

      const baseTabNode = (
        <Flex onClick={() => handleTabChange(item.id)}>
          {schemeName}
          <TypographyV2.Text className="ml-xxs">
            (<span className="text-error">{count}</span>)
          </TypographyV2.Text>
        </Flex>
      );

      switch (tabType as TabTypeEnum) {
        case TabTypeEnum.dropdown: {
          const { options, defaultSelectedKey } = item?.customTab || {};

          const defaultSelectedKeys = !isNil(defaultSelectedKey)
            ? [defaultSelectedKey + '']
            : undefined;
          const selectedKeys = !isNil(dropdownActiveKey)
            ? [dropdownActiveKey + '']
            : undefined;

          const items = options?.map((item) => {
            return {
              label: item.value,
              key: item.key,
            };
          });

          return (
            <Dropdown
              placement="bottom"
              menu={{
                items,
                selectable: true,
                defaultSelectedKeys,
                selectedKeys,
                onSelect: (obj) => {
                  onDropdownChange?.(obj.key, item);
                },
              }}
            >
              {baseTabNode}
            </Dropdown>
          );
        }
        default:
          return baseTabNode;
      }
    },
    [
      activeKey,
      currentCount,
      dropdownActiveKey,
      handleTabChange,
      onDropdownChange,
    ],
  );

  return (
    <div className="border-b">
      <Tabs
        destroyInactiveTabPane
        activeKey={activeKey}
        items={showTabList?.map((item) => {
          return {
            label: renderTabTitle(item),
            key: item.id,
          };
        })}
        className={styles.tabs_custom}
      />
    </div>
  );
};

const useStyles = createStyles(({ css }) => ({
  tabs_custom: css`
    padding-left: 8px;
    .ant-tabs-nav {
      margin-bottom: 0;
      ::before {
        display: none;
      }
      .ant-tabs-nav-list {
        flex-wrap: wrap;
      }
    }

    .ant-tabs-tab {
      margin: 0 !important;
      padding: 0;
      padding-bottom: 8px;
      font-size: 12px;
      font-weight: 500;
      ::after {
        content: '';
        background: #d5d5d5;
        width: 1px;
        height: 16px;
        margin: 0 12px;
      }
      &:nth-last-child(2) {
        ::after {
          display: none;
        }
      }
    }

    .ant-tabs-ink-bar {
      display: none;
    }
  `,
}));
