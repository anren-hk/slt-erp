import { useCallback, useMemo } from 'react';
import { onMmToPx } from '@/utils/fnUtils';
import { CellPopover, type CellPopoverProps } from './components/CellPopover';
import { DragColumnWidth } from './components/DragColumnWidth';
import type { ControlInfo } from '../../../types';

const defaultStyle = {
  borderRight: '1px solid #e5e7eb',
  borderBottom: '1px solid #e5e7eb',
  letterSpacing: 2,
  padding: '8px',
};

type Props = {
  controlInfo?: ControlInfo;
  /**是否支持改变列宽 */
  isEditColumn?: boolean;
  /**改变列宽 */
  onColumnWidthChange?: (index: number, width: number) => void;
} & CellPopoverProps;

/**表格控件 */
export const TableComponent = (props: Props) => {
  const {
    controlInfo,
    isEditColumn = false,
    onDeleteColumn,
    onColumnPositionChange,
    onColumnWidthChange,
    onEditColumnName,
  } = props;
  const { header = [], body = [] } = controlInfo || {};

  const renderCell = useCallback(
    (type: 'header' | 'body', list?: ControlInfo[]) => {
      return list?.map((item) => {
        const { style, label, value, reName } = item;
        const { fontSize = 10, ...rest } = style;
        const commonStyle = {
          ...defaultStyle,
          fontSize: fontSize + 'pt',
          ...rest,
        } as React.CSSProperties;

        if (type === 'header') {
          return (
            <th key={value} style={commonStyle}>
              <div>{reName || label}</div>
            </th>
          );
        } else {
          return (
            <td key={value} style={commonStyle}>
              <div>{label}</div>
            </td>
          );
        }
      });
    },
    [],
  );

  const renderCellPopover = useCallback(
    (list?: ControlInfo[]) => {
      return list?.map((item, idx) => {
        const { style, label, value, reName } = item;
        const { fontSize = 10, ...rest } = style;

        const commonStyle = {
          ...defaultStyle,
          fontSize: fontSize + 'pt',
          ...rest,
        } as React.CSSProperties;

        return (
          <CellPopover
            key={item?.value}
            currentColumnIdx={idx}
            allColumnLength={header?.length}
            columnInfo={item}
            onDeleteColumn={onDeleteColumn}
            onColumnPositionChange={onColumnPositionChange}
            onEditColumnName={onEditColumnName}
          >
            <th key={value} style={commonStyle}>
              <div>{reName || label}</div>
            </th>
          </CellPopover>
        );
      });
    },
    [header?.length, onColumnPositionChange, onDeleteColumn, onEditColumnName],
  );

  const theadProps = useMemo(() => {
    return isEditColumn
      ? {
          title: '编辑表头',
          style: { cursor: 'pointer' },
        }
      : {};
  }, [isEditColumn]);

  return header?.length > 0 && body.length > 0 ? (
    <div>
      {isEditColumn ? (
        <DragColumnWidth
          columns={header}
          onColumnWidthChange={onColumnWidthChange}
        />
      ) : null}
      <table
        style={{
          borderSpacing: 0,
          textAlign: 'left',
          border: '1px solid #e5e7eb',
          borderRight: 0,
          borderBottom: 0,
        }}
      >
        <colgroup>
          {header?.map((item) => {
            const { style, value } = item;
            return <col key={value} style={{ width: onMmToPx(style.width) }} />;
          })}
        </colgroup>
        <thead {...theadProps}>
          <tr>
            {isEditColumn
              ? renderCellPopover(header)
              : renderCell('header', header)}
          </tr>
        </thead>
        <tbody>
          <tr>{renderCell('body', body)}</tr>
        </tbody>
      </table>
    </div>
  ) : null;
};
