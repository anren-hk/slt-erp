import { Space, Select, Typography } from '@slt/base-ui';
import type { LevelData } from '../type';
import { useCallback, useEffect, useRef, useState, type Dispatch } from 'react';
import { DEFAULT_EXPANDED_VALUE } from '../constants';

type TableRightProps = {
  levelKey: number;
  setLevelKey: Dispatch<React.SetStateAction<number>>;
  levelData: LevelData;
  setExpandedRowKeys: Dispatch<React.SetStateAction<string[]>>;
};

function TableRight(props: TableRightProps) {
  const { levelData, setExpandedRowKeys, levelKey, setLevelKey } = props;

  // 选择展示层级
  const setTargetExpandedRowKeys = useCallback(
    (value: number) => {
      const newValue = value - 1;
      setLevelKey(value);
      const newExpandedRowKeys: string[] = [];
      // 将对应层级及其所有父级添加到展开的行中
      for (let i = 0; i <= newValue; i++) {
        const targetLevelData = levelData?.[i];
        if (targetLevelData) {
          newExpandedRowKeys.push(...targetLevelData);
        }
      }

      setExpandedRowKeys(newExpandedRowKeys);
    },
    [levelData, setExpandedRowKeys, setLevelKey],
  );

  useEffect(() => {
    setTargetExpandedRowKeys(levelKey);
  }, [setTargetExpandedRowKeys, levelKey]);
  return (
    <Space>
      <Typography.Text>设置展示层级</Typography.Text>
      <Select
        onChange={(value) => setTargetExpandedRowKeys(value)}
        defaultValue={DEFAULT_EXPANDED_VALUE}
        value={levelKey}
        options={[
          { value: 1, label: '一级' },
          { value: 2, label: '二级' },
          { value: 3, label: '三级' },
          { value: 4, label: '四级' },
        ]}
      />
    </Space>
  );
}

export default TableRight;
