import {
  Button,
  Checkbox,
  Condition,
  Input,
  ReloadOutlined,
  Space,
} from '@slt/base-ui';
import { useDeferredValue, useMemo } from 'react';
import { GridLayoutCheckboxes } from './GridLayoutCheckboxes';
import { useGridCheckboxGroup } from './useGridCheckboxGroup';

export type GridCheckboxGroupProps = {
  alphabeticalSorting?: boolean;
  options?: { label: string; value: string }[];
  disabled?: boolean;
  value?: string[];
  onChange?: (value: string[]) => void;
  onRefreshClick?: () => void;
};

export const GridCheckboxGroup = (props: GridCheckboxGroupProps) => {
  const {
    disabled,
    value,
    onChange: onChangeProps,
    options: optionsProps,
    alphabeticalSorting = false,
    onRefreshClick,
  } = props;

  const {
    options,
    checkAll,
    indeterminate,
    searchWord,
    setSearchWord,
    onSingleChange,
    onCheckAllChange,
  } = useGridCheckboxGroup({
    options: optionsProps,
    value,
    onChange: onChangeProps,
  });

  const deferredSearchWord = useDeferredValue(searchWord);

  const filteredOptions = useMemo(() => {
    return options.filter((option) =>
      option.label.toLowerCase().includes(deferredSearchWord.toLowerCase()),
    );
  }, [deferredSearchWord, options]);

  return (
    <>
      <Space size={16} style={{ marginBottom: '16px' }}>
        <Checkbox
          disabled={disabled}
          indeterminate={indeterminate}
          onChange={onCheckAllChange}
          checked={checkAll}
        >
          全选
        </Checkbox>
        <Input.Search
          allowClear
          onSearch={(value, e) => {
            setSearchWord(value);
            e?.stopPropagation();
            e?.preventDefault();
          }}
          maxLength={20}
          style={{ width: 240 }}
          placeholder="输入搜索，回车查看结果"
        />
        <Condition visible={!!onRefreshClick}>
          <Button
            icon={<ReloadOutlined />}
            type="link"
            onClick={onRefreshClick}
          />
        </Condition>
        {/* 只有一个输入框，回车就会触发form的提交 */}
        <div style={{ display: 'none' }}>
          <Input />
        </div>
      </Space>
      <Checkbox.Group
        style={{
          width: '100%',
        }}
        value={value}
        disabled={disabled}
      >
        <GridLayoutCheckboxes
          onSingleChange={onSingleChange}
          options={filteredOptions}
          searchWord={deferredSearchWord}
          alphabeticalSorting={alphabeticalSorting}
        />
      </Checkbox.Group>
    </>
  );
};
