import { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  Button,
  DeleteOutlined,
  Flex,
  Input,
  msgWarn,
  Popover,
} from '@slt/base-ui';
import type { ControlInfo } from '@/pages/printTemplateManagement/printTemplateEditor/types';

export type CellPopoverProps = {
  /**删除列 */
  onDeleteColumn?: (obj: ControlInfo) => void;
  /**改变列位置 */
  onColumnPositionChange?: (preIdx: number, nextIdx: number) => void;
  /**改变列名 */
  onEditColumnName?: (preIdx: number, value: string) => void;
};

type Props = {
  children: React.ReactNode;
  /**当前列信息 */
  columnInfo: ControlInfo;
  /**当前列位置 */
  currentColumnIdx: number;
  /**总列数 */
  allColumnLength: number;
} & CellPopoverProps;

export const CellPopover = (props: Props) => {
  const {
    children,
    columnInfo,
    currentColumnIdx,
    allColumnLength,
    onDeleteColumn,
    onColumnPositionChange,
    onEditColumnName,
  } = props;

  const [visible, setVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const isFirstColumn = useMemo(
    () => currentColumnIdx === 0,
    [currentColumnIdx],
  );
  const isLastColumn = useMemo(
    () => currentColumnIdx === allColumnLength - 1,
    [allColumnLength, currentColumnIdx],
  );

  const onOpenChange = useCallback(
    (value: boolean) => {
      if (value) {
        setInputValue(columnInfo?.reName || columnInfo?.label);
      }

      setVisible(value);
    },
    [columnInfo],
  );

  const handleSave = useCallback(() => {
    if (inputValue) {
      onEditColumnName?.(currentColumnIdx, inputValue);
      setVisible(false);
    } else {
      msgWarn('请输入');
    }
  }, [currentColumnIdx, inputValue, onEditColumnName]);

  const popoverContent = useMemo(() => {
    return (
      <div>
        <Flex>
          <Button
            type="link"
            size="small"
            disabled={isFirstColumn}
            onClick={() => {
              onColumnPositionChange?.(currentColumnIdx, currentColumnIdx - 1);
              setVisible(false);
            }}
          >
            <ArrowLeftOutlined title="左移" className="text-base" />
          </Button>

          <Button
            type="link"
            size="small"
            disabled={isLastColumn}
            onClick={() => {
              onColumnPositionChange?.(currentColumnIdx, currentColumnIdx + 1);
              setVisible(false);
            }}
          >
            <ArrowRightOutlined title="右移" className="text-base" />
          </Button>
          <Button
            type="link"
            size="small"
            disabled={isFirstColumn ? isLastColumn : false}
            onClick={() => {
              onDeleteColumn?.(columnInfo);
              setVisible(false);
            }}
          >
            <DeleteOutlined title="删除" className="text-base" />
          </Button>
        </Flex>
        <Flex className="mt-sm">
          <Input.TextArea
            maxLength={20}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value?.trim());
            }}
          />
          <Button
            type="primary"
            size="small"
            className="ml-sm"
            onClick={handleSave}
          >
            修改
          </Button>
        </Flex>
      </div>
    );
  }, [
    columnInfo,
    currentColumnIdx,
    handleSave,
    inputValue,
    isFirstColumn,
    isLastColumn,
    onColumnPositionChange,
    onDeleteColumn,
  ]);

  return (
    <Popover
      content={popoverContent}
      placement="topLeft"
      title={null}
      trigger="click"
      open={visible}
      onOpenChange={onOpenChange}
    >
      {children}
    </Popover>
  );
};
