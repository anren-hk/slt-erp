import { useCallback, useMemo, useState } from 'react';
import { Flex, CaretRightOutlined, CaretDownOutlined } from '@slt/base-ui';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css, token }) => ({
  expandIcon: css`
    font-size: 14px;
    color: rgba(0, 0, 0, 0.45);
    cursor: pointer;
  `,
  expandButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  `,
}));

/***
 * @module table 展开全部配置hook
 * @description 用于table的展开全部按钮基础配置
 */
export interface UseExpandAllButtonOptions<T = any> {
  /** 数据源，用于获取所有可展开的行键 */
  dataSource: T[];
  /** 行键字段名 */
  rowKey?: string;
  /** 展开状态变化回调 */
  onExpandAllChange?: (expandAll: boolean, expandedKeys: string[]) => void;
  /** 自定义图标 */
  icon?: {
    expand?: React.ReactNode;
    collapse?: React.ReactNode;
  };
  /** 初始展开状态 */
  defaultExpandAll?: boolean;
  /** 自定义列宽 */
  columnWidth?: number;
}

export const useExpandAllButton = (options: UseExpandAllButtonOptions) => {
  const {
    dataSource,
    rowKey = 'id',
    onExpandAllChange,
    icon,
    defaultExpandAll = false,
    columnWidth = 30,
  } = options;

  const { styles } = useStyles();
  const [expandAll, setExpandAll] = useState(defaultExpandAll);
  const [expandedRowKeys, setExpandedRowKeys] = useState<string[]>([]);

  const handleToggle = useCallback(() => {
    const newExpandAll = !expandAll;
    let newExpandedKeys: string[] = [];

    if (newExpandAll) {
      newExpandedKeys = dataSource.map((record) => String(record[rowKey]));
    }

    setExpandAll(newExpandAll);
    setExpandedRowKeys(newExpandedKeys);
    onExpandAllChange?.(newExpandAll, newExpandedKeys);
  }, [expandAll, dataSource, rowKey, onExpandAllChange]);

  const handleExpandedRowsChange = useCallback(
    (keys: readonly React.Key[]) => {
      const stringKeys = keys as string[];
      setExpandedRowKeys(stringKeys);

      const allKeys = dataSource.map((record) => String(record[rowKey]));
      const isAllExpanded =
        allKeys.length > 0 && allKeys.every((key) => stringKeys.includes(key));

      if (isAllExpanded !== expandAll) {
        setExpandAll(isAllExpanded);
      }
    },
    [dataSource, rowKey, expandAll],
  );

  const expandColumnTitle = useMemo(() => {
    return (
      <div className={styles.expandButton} onClick={handleToggle}>
        {expandAll
          ? icon?.collapse || (
              <CaretDownOutlined
                title="收起全部"
                className={styles.expandIcon}
              />
            )
          : icon?.expand || (
              <CaretRightOutlined
                title="展开全部"
                className={styles.expandIcon}
              />
            )}
      </div>
    );
  }, [expandAll, handleToggle, icon, styles]);

  const expandIconCustom = ({
    expanded,
    onExpand,
    record,
  }: {
    expanded: boolean;
    onExpand: (record: any, event: React.MouseEvent<HTMLElement>) => void;
    record: any;
  }) =>
    expanded ? (
      <CaretDownOutlined
        className={styles.expandIcon}
        title="收起"
        onClick={(e) => onExpand(record, e)}
      />
    ) : (
      <CaretRightOutlined
        className={styles.expandIcon}
        title="展开"
        onClick={(e) => onExpand(record, e)}
      />
    );

  return {
    expandAll,
    expandedRowKeys,
    expandColumnTitle,
    handleToggle,
    handleExpandedRowsChange,
    setExpandedRowKeys,
    expandConfig: {
      expandedRowKeys,
      onExpandedRowsChange: handleExpandedRowsChange,
      columnTitle: expandColumnTitle,
      expandIcon: expandIconCustom,
      columnWidth,
    },
  };
};
