import {
  CaretRightOutlined,
  Checkbox,
  Collapse,
  Condition,
  Empty,
  Flex,
  type CollapseProps,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import type { CollapsibleCheckboxGroupProps } from './types';
import { useCollapsibleCheckboxGroup } from './useCollapsibleCheckboxGroup';
import { useMemo } from 'react';
import { OperableOptionGroup } from '../operableOptionGroup/OperableOptionGroup';

/** 可展开收起的多个CheckboxGroup组
 * * 默认全部展开
 * * 支持全选所有Checkbox选项
 * * 支持全选/半勾选部分CheckboxGroup
 */
export const CollapsibleCheckboxGroup = (
  props: CollapsibleCheckboxGroupProps,
) => {
  const { styles } = useStyles();
  const {
    groupList,
    valueKeys,
    checkedAll,
    indeterminate,
    defaultActiveKey,
    highLightValue,
    wrapperClassName,
    showEmpty,
    handleCheckAll,
    handleCurrentGroupCheckedKeys,
    handleOptionGroupChange,
    handleCheckCurrentGroup,
    ...restProps
  } = useCollapsibleCheckboxGroup(props);

  const collapseItems: CollapseProps['items'] = useMemo(() => {
    return groupList.reduce((total: CollapseProps['items'], r) => {
      const { key, title, options } = r;
      if (options.length) {
        const checkedKeys = handleCurrentGroupCheckedKeys(key);
        /** 全选 */
        const checkedAll =
          options.length > 0 && checkedKeys.length === options.length;
        /** 半勾选 */
        const indeterminate =
          options.length > 0 &&
          checkedKeys.length > 0 &&
          checkedKeys.length < options.length;

        total?.push({
          key,
          label: (
            <Checkbox
              indeterminate={indeterminate}
              checked={checkedAll}
              disabled={!options.length}
              onChange={(e) => {
                handleCheckCurrentGroup(e.target.checked, r.key);
              }}
            >
              {title}
            </Checkbox>
          ),
          children: (
            <OperableOptionGroup
              {...restProps}
              type="checkbox"
              highLightValue={highLightValue}
              list={options}
              value={valueKeys}
              onChange={(list) =>
                handleOptionGroupChange(list as string[], r.key)
              }
            />
          ),
        });
      }

      return total;
    }, []);
  }, [
    groupList,
    valueKeys,
    highLightValue,
    handleCheckCurrentGroup,
    handleCurrentGroupCheckedKeys,
    handleOptionGroupChange,
  ]);

  return (
    <Flex vertical className={wrapperClassName}>
      <Checkbox
        disabled={showEmpty}
        indeterminate={indeterminate}
        checked={checkedAll}
        onChange={(e) => handleCheckAll(e.target.checked)}
      >
        全选
      </Checkbox>
      <Condition visible={showEmpty}>
        <Empty />
      </Condition>
      <Condition visible={!showEmpty}>
        <Collapse
          ghost
          collapsible="icon"
          className={styles.collapse}
          defaultActiveKey={defaultActiveKey}
          items={collapseItems}
          expandIcon={({ isActive }) => (
            <CaretRightOutlined rotate={isActive ? 90 : 0} />
          )}
        />
      </Condition>
    </Flex>
  );
};

const useStyles = createStyles(({ css }) => {
  return {
    collapse: css`
      .ant-collapse-item {
        .ant-collapse-header {
          padding: 16px 0 8px;
        }

        .ant-collapse-content .ant-collapse-content-box {
          padding: 0 16px;
        }
      }
    `,
  };
});
