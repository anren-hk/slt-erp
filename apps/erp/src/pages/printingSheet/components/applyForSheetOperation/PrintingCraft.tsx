import {
  ColumnWidth,
  DeleteOutlined,
  EditableTable,
  Flex,
  msgWarn,
  Partition,
  PlusOutlined,
  Typography,
  type RcTableReference,
} from '@slt/base-ui';
import { v4 as uuidv4 } from 'uuid';
import type { PrintingPackageCraftRequest } from '@slt/services';
import { debounce } from 'lodash-es';
import { useMemo, useState, type LegacyRef } from 'react';
import { printingCraftTableColumns } from './utils/constants';
import type { PrintingCraftProps } from './types';
import type { CommonRecord } from '@slt/base-utils';

const { Link } = Typography;

/** 印刷工艺 */
export const PrintingCraft = (props: PrintingCraftProps) => {
  const { id, value = [], onChange, printingCraftRef, type } = props;

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const dataSource = useMemo(() => {
    return value.map((item) => {
      if (item.key) {
        return item;
      }
      return {
        ...item,
        key: uuidv4(),
      };
    });
  }, [value]);

  const onRowDataChange = debounce(
    (_, list?: PrintingPackageCraftRequest[]) => {
      list && onChange?.(list);
    },
    200,
  );

  const handleAddRow = () => {
    onChange?.([
      ...dataSource,
      {
        key: uuidv4(),
      },
    ]);
  };

  const handleDeleteRow = () => {
    if (!selectedKeys.length) {
      msgWarn('请选择要删除的行');
      return;
    }

    const filteredValue = dataSource?.filter((item) => {
      return !selectedKeys.includes(item.key);
    });

    if (filteredValue?.length === 0) {
      msgWarn('至少保留一行数据');
      return;
    }

    onChange?.(filteredValue);
    setSelectedKeys([]);
  };

  return (
    <Partition title="印刷工艺" id={id}>
      {type !== 3 ? (
        <Flex gap={8}>
          <Link onClick={handleAddRow}>
            <PlusOutlined />
            添加行
          </Link>
          <Link onClick={handleDeleteRow}>
            <DeleteOutlined />
            删除行
          </Link>
        </Flex>
      ) : null}
      <EditableTable
        id="1745387554443"
        rowKey="key"
        ref={printingCraftRef as unknown as LegacyRef<RcTableReference>}
        resizableHeader
        pagination={false}
        columns={printingCraftTableColumns}
        dataSource={dataSource}
        handleSave={onRowDataChange}
        rowSelection={
          type !== 3
            ? {
                type: 'checkbox',
                columnWidth: ColumnWidth.Checkbox,
                selectedRowKeys: selectedKeys,
                onChange: (selectedRowKeys) => {
                  setSelectedKeys(selectedRowKeys as string[]);
                },
              }
            : undefined
        }
        virtual
        scroll={{ y: 300 }}
        showIndex
      />
    </Partition>
  );
};
