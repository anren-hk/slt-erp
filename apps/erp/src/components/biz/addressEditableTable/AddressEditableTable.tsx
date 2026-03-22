import {
  ColumnWidth,
  Condition,
  EditableTable,
  Flex,
  LinkButton,
  msgWarn,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useCallback, useState } from 'react';
import { useColumns } from './useColumns';
import { v4 as uuidv4 } from 'uuid';

type Props = {
  value?: CommonRecord[];
  onChange?: (value?: CommonRecord[]) => void;
  isViewMode: boolean;
  tableId: string;
};

export const AddressEditableTable = (props: Props) => {
  const { value, isViewMode, tableId, onChange } = props;

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const { columns } = useColumns();

  const onClickAdd = useCallback(() => {
    if (value?.length && value?.length >= 10) {
      msgWarn('最多创建10条数据');
    } else {
      onChange?.([...(value ?? []), { id: uuidv4() }]);
    }
  }, [onChange, value]);

  const onClickDelete = useCallback(() => {
    if (!selectedKeys.length) {
      msgWarn('至少选择一个地址');
      return;
    }

    if (selectedKeys.length && selectedKeys.length === value?.length) {
      msgWarn('至少保留一个地址');
      return;
    }

    onChange?.(
      value?.filter((value) => {
        const isSelected = selectedKeys.includes(value.id);
        return !isSelected;
      }),
    );
    setSelectedKeys([]);
  }, [onChange, selectedKeys, value]);

  const handleSave = useCallback(
    (
      record: CommonRecord | undefined,
      list: CommonRecord[] | undefined,
      changed?: CommonRecord,
    ) => {
      const changedKey = Object.keys(changed ?? {})[0];

      if (changedKey === 'preset') {
        const preset = changed?.preset;
        if (preset) {
          const newList = list?.map((item) => ({
            ...item,
            preset: item.id === record?.id,
          }));
          onChange?.(newList ?? []);
        }
      } else {
        onChange?.(list ?? []);
      }
    },
    [onChange],
  );

  return (
    <Flex vertical>
      <Condition visible={!isViewMode}>
        <Flex className="mb-xs" vertical={false} gap={8}>
          <LinkButton sceneType="add" onClick={onClickAdd}>
            添加行
          </LinkButton>
          <LinkButton sceneType="delete" onClick={onClickDelete}>
            删除行
          </LinkButton>
        </Flex>
      </Condition>
      <EditableTable
        columnsSetting={false}
        resizableHeader
        showIndex
        rowKey="id"
        id={tableId}
        dataSource={value}
        rowSelection={{
          type: 'checkbox',
          columnWidth: ColumnWidth.Checkbox,
          selectedRowKeys: selectedKeys,
          onChange: (selectedRowKeys) => {
            setSelectedKeys(selectedRowKeys as string[]);
          },
        }}
        columns={columns}
        pagination={false}
        handleSave={handleSave}
      />
    </Flex>
  );
};
