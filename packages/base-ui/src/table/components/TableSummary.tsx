import { type TableColumnType } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo } from 'react';
import type { SummaryColumnFields } from '@slt/biz-ui';
import { getSummaryByColumn } from '@slt/utils';
import { Table, Typography } from 'antd';

type SummaryStatisticsProps<T> = {
  /** 是否有行选择 */
  hasRowSelection?: boolean;
  /** 表格columns */
  tableColumns?: TableColumnType<T>[];
  /** 合计数据映射表，key为tableColumns中的key，value为需要显示值 */
  summaryData: CommonRecord | SummaryColumnFields[];
  /**
   * 当summaryData为数组时，需要responseData用于计算合计值
   */
  responseData: CommonRecord[];
};

/**
 * @Desc: table合计行
 */
export const TableSummary = <T,>(props: SummaryStatisticsProps<T>) => {
  const { tableColumns, summaryData, hasRowSelection, responseData } = props;
  const { styles } = useStyles();

  const columns = useMemo(() => {
    if (!tableColumns) {
      return [];
    }

    const newColumns = tableColumns.filter(
      (item) => item.dataIndex !== 'placeholder' && item.key !== 'placeholder',
    );

    if (!hasRowSelection) {
      newColumns.shift();
    }
    return newColumns.filter((column) => !column.hidden);
  }, [hasRowSelection, tableColumns]);

  const data = useMemo(() => {
    if (Array.isArray(summaryData)) {
      return getSummaryByColumn(responseData, summaryData);
    }
    return summaryData;
  }, [summaryData, responseData]);

  const getColumnKeys = useCallback(
    (columns: TableColumnType<T>[], parentKey?: string) => {
      let keys: string[] = [];
      columns?.forEach((column) => {
        // 如果有子项，则递归获取子项的 key
        if (column.children) {
          // 检查是否需要拼接 key，默认为 true（即默认拼接）
          const shouldJoinKey = column.summaryKeyJoin !== false;
          // 如果需要拼接，传入当前列的 key 作为父级 key；否则传入 undefined
          const nextParentKey = shouldJoinKey ? column.key : undefined;
          keys = keys.concat(getColumnKeys(column.children, nextParentKey));
        } else {
          // 如果有父级 key，则拼接：子列key-父级key
          const finalKey = parentKey
            ? `${column.key}-${parentKey}`
            : column.key;
          keys.push(finalKey);
        }
      });
      return keys;
    },
    [],
  );

  const columnKeys = getColumnKeys(columns); // 第一次调用不传 parentKey

  return (
    <Table.Summary.Row className={styles.summary_column}>
      <Table.Summary.Cell
        index={0}
        className="summary_column_td text-left font-strong"
      >
        合计
      </Table.Summary.Cell>
      {columnKeys.map((key, index) => {
        return (
          <Table.Summary.Cell
            key={key}
            index={index + 1}
            className="summary_column_td"
          >
            <Typography.Text title={data[key] as string} ellipsis>
              {data[key]}
            </Typography.Text>
          </Table.Summary.Cell>
        );
      })}
      <Table.Summary.Cell index={columnKeys.length + 1} className="!p-0" />
    </Table.Summary.Row>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  summary_column: css`
    .summary_column_td {
      font-size: ${token.fontSizeLG}px;
      color: ${token.colorText};
      font-weight: 500;
      background-color: ${token.colorWhite};

      span {
        font-size: ${token.fontSizeLG}px;
        color: ${token.colorText};
      }
    }
  `,
}));
