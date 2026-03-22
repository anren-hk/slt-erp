import { Button, Input, Space } from '@slt/base-ui';
import type { QuickSearchProps } from './types';
import { memo } from 'react';
/**子列表快速查询-前端处理查询 */
export const QuickSearch = memo((props: QuickSearchProps) => {
  const {
    label = '快速查询',
    inputVal,
    placeholder,
    onInputChange,
    handleQuery,
    handleReset,
  } = props;
  return (
    <Space className="pb-xs">
      {label}
      <Input
        value={inputVal}
        placeholder={placeholder}
        onChange={onInputChange}
        onPressEnter={handleQuery}
        className="w-[220px]"
      />
      <Button type="primary" onClick={handleQuery}>
        查询
      </Button>
      <Button onClick={handleReset}>重置</Button>
    </Space>
  );
});
