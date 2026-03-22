import {
  Button,
  CalendarOutlined,
  Condition,
  EditableTable,
  Flex,
  LinkButton,
  TeamOutlined,
} from '@slt/base-ui';
import type { TargetSettingDetailTableProps } from './types';
import { useDetailTable } from './hooks/useDetailTable';
import { getSummaryData } from '../../utils/constants';
import { createStyles } from 'antd-style';
import { AssessmentDimensionEnumObj } from '../../types';
import { useViewportHeight } from '@/hooks/useViewportHeight';

// 除table外的其他元素高度总和
const OTHER_HEIGHT = 656;
// 节流时间
const THROTTLE_TIME = 1000;
// 最小表格高度
const MIN_TABLE_HEIGHT = 280;

export const TargetSettingDetailTable = (
  props: TargetSettingDetailTableProps,
) => {
  const {
    decomposeMonth,
    assessType,
    assessDimension,
    assessIndex,
    isView,
    value,
  } = props;
  const {
    editableTableRef,
    selectedRowKeys,
    noShowOperationBtn,
    columns,
    expandedRowKeys,
    companyMonthSummaryData,
    onExpand,
    handleAddRow,
    handleDeleteRow,
    handleSave,
    setSelectedRows,
    getRowClassName,
    getCheckboxProps,
    handleAverageByObject,
    handleAverageByMonth,
  } = useDetailTable(props);

  const { styles } = useStyles();
  const tableHeight = useViewportHeight({
    offset: OTHER_HEIGHT,
    delay: THROTTLE_TIME,
    minHeight: MIN_TABLE_HEIGHT,
  });

  return (
    <Flex vertical className="w-full">
      <Flex className="w-full">
        {decomposeMonth ? (
          <Button
            type="link"
            className="py-0 pl-0 pr-lg text-base"
            icon={<CalendarOutlined />}
            onClick={handleAverageByMonth}
            disabled={isView}
          >
            按月平均分配
          </Button>
        ) : (
          <Button
            type="link"
            className="py-0 pl-0 pr-lg text-base"
            icon={<TeamOutlined />}
            onClick={handleAverageByObject}
            disabled={isView}
          >
            按对象平均分配
          </Button>
        )}
        <Condition visible={!!(!isView && !noShowOperationBtn)}>
          <Flex className="w-full gap-lg">
            <LinkButton sceneType="add" onClick={handleAddRow}>
              添加行
            </LinkButton>
            <LinkButton sceneType="delete" onClick={handleDeleteRow}>
              删除行
            </LinkButton>
          </Flex>
        </Condition>
      </Flex>
      <Flex className={styles.detail_table}>
        <EditableTable
          className="w-full"
          ref={editableTableRef}
          resizableHeader
          pagination={false}
          columns={columns}
          dataSource={value}
          rowClassName={noShowOperationBtn ? getRowClassName : undefined}
          summaryData={
            !noShowOperationBtn
              ? getSummaryData(assessIndex)
              : companyMonthSummaryData
          }
          showIndex={!noShowOperationBtn}
          expandable={{
            expandIcon: () => null,
            indentSize: 0,
            expandedRowKeys,
            onExpand: (expanded, record) => onExpand(record),
          }}
          rowSelection={
            isView
              ? undefined
              : {
                  type: 'checkbox',
                  selectedRowKeys,
                  onChange: (_, selectedRows) => {
                    setSelectedRows(selectedRows);
                  },
                  getCheckboxProps: noShowOperationBtn
                    ? getCheckboxProps
                    : undefined,
                }
          }
          needRowClickStyle={false}
          scroll={
            assessDimension === AssessmentDimensionEnumObj.商品
              ? { y: tableHeight }
              : undefined
          }
          rowKey="uid"
          handleSave={handleSave}
          id={`targetSettingDetailTable-${assessDimension}-${assessType}`}
          virtual={assessDimension === AssessmentDimensionEnumObj.商品}
        />
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ css, prefixCls }) => ({
  detail_table: css`
    width: 100%;
    overflow-x: scroll;
    .${prefixCls}-table {
      .sub-total-row {
        background-color: #f0f0f0;
        :hover {
          .${prefixCls}-table-cell {
            background-color: #f0f0f0;
          }
        }
        .${prefixCls}-table-cell.${prefixCls}-table-cell-fix-right {
          background-color: #f0f0f0;
        }
      }
      .${prefixCls}-table-cell {
        .${prefixCls}-form-item-control-input {
          .${prefixCls}-select-compact-item:not(.${prefixCls}-select-status-success) {
            z-index: 1;
          }
        }
      }
    }
  `,
}));
