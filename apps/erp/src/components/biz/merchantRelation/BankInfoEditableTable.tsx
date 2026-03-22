import { v4 as uuidv4 } from 'uuid';
import {
  ColumnWidth,
  Condition,
  EditableTable,
  Flex,
  LinkButton,
  msgError,
  msgWarn,
  type EditableTableColumnType,
} from '@slt/base-ui';
import { useCallback, useMemo, useState } from 'react';
import type { MerchantBankInfoDTO } from './merchantRelation.type';

type Props = {
  isViewMode: boolean;
  value?: MerchantBankInfoDTO[];
  onChange?: (value?: MerchantBankInfoDTO[]) => void;
};

export const BankInfoEditableTable = (props: Props) => {
  const { isViewMode, value = [], onChange } = props;
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const columns = useMemo(
    (): EditableTableColumnType<MerchantBankInfoDTO>[] => [
      {
        title: '设为默认',
        key: 'preset',
        valueType: 'switch',
        width: 68,
      },
      {
        title: '账户名称',
        key: 'accountName',
        valueType: 'input',
        width: 300,
        fieldProps: { maxLength: 40 },
      },
      {
        title: '开户银行',
        key: 'openingBank',
        valueType: 'input',
        width: 300,
        fieldProps: { maxLength: 50 },
      },
      {
        title: '银行账号',
        key: 'bankAccount',
        valueType: 'input',
        width: 300,
        fieldProps: { maxLength: 40 },
      },
    ],
    [],
  );

  const handleClickAdd = useCallback(() => {
    if (value?.length && value?.length >= 10) {
      msgWarn('最多创建10条数据');
    } else {
      onChange?.([...(value ?? []), { uuid: uuidv4(), preset: !value.length }]);
    }
  }, [onChange, value]);

  const handleClickDelete = useCallback(() => {
    if (!selectedKeys.length) {
      msgWarn('至少选择一个银行');
      return;
    }

    if (selectedKeys.length && selectedKeys.length === value?.length) {
      msgWarn('至少保留一个银行');
      return;
    }

    onChange?.(
      value?.filter((r) => {
        const isSelected = selectedKeys.includes(r?.uuid ?? '');
        return !isSelected;
      }),
    );
    setSelectedKeys([]);
  }, [onChange, selectedKeys, value]);

  const handleSave = useCallback(
    (
      record: MerchantBankInfoDTO | undefined,
      list: MerchantBankInfoDTO[] | undefined,
      changed?: MerchantBankInfoDTO,
    ) => {
      if ('preset' in (changed ?? {})) {
        // 设置默认银行，要取消其他行的默认开关
        const newList = list?.map((item) => ({
          ...item,
          preset: item.uuid === record?.uuid,
        }));
        onChange?.(newList ?? []);

        if (!changed?.preset) {
          msgError('需要开启一个默认银行账户');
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
          <LinkButton sceneType="add" onClick={handleClickAdd}>
            添加行
          </LinkButton>
          <LinkButton sceneType="delete" onClick={handleClickDelete}>
            删除行
          </LinkButton>
        </Flex>
      </Condition>
      <EditableTable
        columnsSetting={false}
        resizableHeader
        showIndex
        rowKey="uuid"
        id="1766397830507"
        dataSource={value}
        columns={columns}
        pagination={false}
        rowSelection={{
          type: 'checkbox',
          columnWidth: ColumnWidth.Checkbox,
          selectedRowKeys: selectedKeys,
          onChange: (rowKeys) => {
            setSelectedKeys(rowKeys as string[]);
          },
        }}
        handleSave={handleSave}
      />
    </Flex>
  );
};
