import {
  Condition,
  EditableTable,
  Flex,
  LinkButton,
  message,
  type EditableTableRef,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import {
  basicFinanceProjectQuery,
  type ExpenseAndOtherIncomeBillDetailListParams,
} from '@slt/services';
import type { BillTypeEnum } from '@slt/utils';
import { useMount } from 'ahooks';
import { cloneDeep } from 'lodash-es';
import { useCallback, useMemo, useState, type RefObject } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useColumns } from './useColumns';

type Props = {
  type: 'add' | 'edit' | 'view';
  billType: BillTypeEnum;
  value?: ExpenseAndOtherIncomeBillDetailListParams[];
  editableTableRef?: RefObject<EditableTableRef>;
  onChange?: (value: ExpenseAndOtherIncomeBillDetailListParams[]) => void;
};

export const DetailListEditableTable = (props: Props) => {
  const { type, value, billType, editableTableRef, onChange } = props;

  const isViewMode = type === 'view';

  const [selectedRows, setSelectedRows] = useState<CommonRecord[]>([]);

  const { columns } = useColumns({ isViewMode, value, billType });

  const handleAddRow = useCallback(() => {
    onChange?.([
      ...(value ?? []),
      {
        tempId: uuidv4(),
      },
    ]);
  }, [value, onChange]);

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((row) => row.tempId);
  }, [selectedRows]);

  const handleDeleteRow = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      message?.info('请先勾选数据');
    } else {
      onChange?.(
        value?.filter((row) => !selectedRowKeys.includes(row.tempId)) ?? [],
      );
      setSelectedRows([]);
    }
  }, [onChange, value, selectedRowKeys]);

  const handleSave = useCallback(
    async (
      record?: ExpenseAndOtherIncomeBillDetailListParams,
      dataSource?: ExpenseAndOtherIncomeBillDetailListParams[],
      changed?: Partial<ExpenseAndOtherIncomeBillDetailListParams>,
    ) => {
      let tempDataSource = cloneDeep(dataSource);
      if (changed !== undefined && Object.keys(changed)[0] === 'account') {
        let accountNo = undefined;

        const response = await net.fetch(
          basicFinanceProjectQuery({ id: changed.account?.value ?? '' }),
        );
        if (response.success) {
          accountNo = response?.data?.projectNo;
        }

        tempDataSource = tempDataSource?.map((item) => {
          const { ...rest } = item;

          return {
            ...rest,
            accountId:
              item.tempId === record?.tempId
                ? changed.account?.value
                : item.accountId,
            accountNo:
              item.tempId === record?.tempId ? accountNo : item.accountNo,
          };
        });

        onChange?.(tempDataSource ?? []);
      } else {
        onChange?.(dataSource ?? []);
      }
    },
    [onChange],
  );

  useMount(() => {
    if (type === 'add') {
      handleAddRow();
    }
  });

  return (
    <Flex vertical className="w-full gap-xs pt-xxs">
      <Condition visible={!isViewMode}>
        <Flex className="w-full gap-sm">
          <LinkButton sceneType="add" onClick={handleAddRow}>
            添加行
          </LinkButton>
          <LinkButton sceneType="delete" onClick={handleDeleteRow}>
            删除行
          </LinkButton>
        </Flex>
      </Condition>
      <EditableTable
        ref={editableTableRef}
        resizableHeader
        showIndex
        pagination={false}
        columns={columns}
        summaryData={[
          {
            key: 'amount',
            needDecimals: 2,
          },
        ]}
        dataSource={value}
        rowSelection={
          isViewMode
            ? undefined
            : {
                type: 'checkbox',
                columnWidth: 42,
                selectedRowKeys,
                onChange: (_, selectedRows) => {
                  setSelectedRows(selectedRows);
                },
              }
        }
        scroll={{ y: 200 }}
        rowKey="tempId"
        handleSave={handleSave}
        id={`${billType}_detailListEditableTable`}
        virtual
      />
    </Flex>
  );
};
