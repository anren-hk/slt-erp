import type { EditableTableRef, NewFormInstance } from '@slt/base-ui';
import { EditableTable, Flex, Form, LinkButton, message } from '@slt/base-ui';
import { useCallback, useMemo, useState } from 'react';
import { getPackageRulesContentTableColumns } from './columns';
import type { IFormData, PackageRule } from './types';

type Props = {
  form: NewFormInstance<IFormData>;
  value?: Array<PackageRule>;
  onChange?: (newVal: Array<PackageRule>) => void;
  editableTableRef: React.RefObject<EditableTableRef>;
};

/**
 * @description 新增促销规则 - 打包规则
 * @author anye
 * @date 2024-11-01
 */
export const PackageRulesContent = (props: Props) => {
  const { form, value, editableTableRef, onChange } = props;

  const [selectedRowKeys, setSelectedRowKeys] = useState<Array<string>>([]);

  const packageType = Form.useWatch('packageType', form);

  const onClickAdd = useCallback(() => {
    const exists = form.getFieldValue('packageRules') as
      | Array<PackageRule>
      | undefined;
    const newList = [
      ...(exists ?? []),
      { frontKey: String(Date.now()) } as PackageRule,
    ];
    onChange?.(newList);
  }, [form, onChange]);

  const onClickDelete = useCallback(
    (ids: Array<string>) => {
      if (!ids.length) {
        message.info('请先选择数据');
        return;
      }

      const exists = form.getFieldValue('packageRules') as
        | Array<PackageRule>
        | undefined;
      const newList =
        exists?.filter(
          (item) => !ids.map(String).includes(String(item.frontKey)),
        ) ?? [];
      onChange?.(newList);
    },
    [form, onChange],
  );

  const tableColumns = useMemo(() => {
    return getPackageRulesContentTableColumns({ packageType, onClickDelete });
  }, [onClickDelete, packageType]);

  return (
    <Flex vertical>
      <Flex className="mb-xs" vertical={false} gap={8}>
        <LinkButton sceneType="add" onClick={onClickAdd}>
          添加行
        </LinkButton>
        <LinkButton
          sceneType="delete"
          onClick={() => {
            onClickDelete(selectedRowKeys);
          }}
        >
          删除行
        </LinkButton>
      </Flex>
      <EditableTable
        ref={editableTableRef}
        id="1730962930"
        showIndex
        resizableHeader
        columns={tableColumns}
        dataSource={value}
        rowSelection={{
          type: 'checkbox',
          selectedRowKeys,
          onChange: (keys) => {
            setSelectedRowKeys(keys as Array<string>);
          },
        }}
        handleSave={(_, list) => {
          onChange?.(list ?? []);
        }}
        scroll={{ y: 200 }}
        rowKey="frontKey"
        pagination={false}
      />
    </Flex>
  );
};
