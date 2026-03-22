import {
  ColumnWidth,
  Condition,
  EditableTable,
  Flex,
  LinkButton,
  message,
  type EditableTableRef,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { financeSettleAccountGetAccountSettleType } from '@slt/services';
import { cloneDeep } from 'lodash-es';
import { useCallback, useMemo, useState, type ForwardedRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useColumns } from './useColumns';
import { net } from '@slt/net';
import { useMount } from 'ahooks';
import type { BillActionType } from '@/hooks/bizHooks/useBillOperate';
import { BillTypeEnum } from '@slt/utils';

type Props = {
  isPay?: boolean;
  type: BillActionType;
  value?: CommonRecord[];
  editableTableRef?: ForwardedRef<EditableTableRef>;
  isRequired?: boolean;
  onChange?: (value: CommonRecord[]) => void;
};

export const DetailListEditableTable = (props: Props) => {
  const { isPay, type, value, editableTableRef, isRequired, onChange } = props;

  /** 详情页或按单结算页，收付款明细不可编辑 */
  const basicDisabled = useMemo(
    () => type === 'view' || type === 'settle',
    [type],
  );

  const [selectedRows, setSelectedRows] = useState<CommonRecord[]>([]);

  const { columns } = useColumns({ basicDisabled, value, isRequired });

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
    if (!selectedRowKeys.length) {
      message?.info('请先勾选数据');
      return;
    }

    onChange?.(
      value?.filter((row) => !selectedRowKeys.includes(row.tempId)) ?? [],
    );
    setSelectedRows([]);
  }, [onChange, value, selectedRowKeys]);

  const handleSave = useCallback(
    async (
      record?: CommonRecord,
      dataSource?: CommonRecord[],
      changed?: Partial<CommonRecord>,
    ) => {
      let tempDataSource = cloneDeep(dataSource);
      if (changed !== undefined && Object.keys(changed)[0] === 'accountName') {
        let settleType = undefined;
        let accountNo = undefined;
        if (changed.accountName?.value) {
          const response = await net.fetch(
            financeSettleAccountGetAccountSettleType(
              changed.accountName?.value,
            ),
          );
          if (response.success) {
            const { settleTypeConfigId, settleConfigName, settleAccountNo } =
              response.data || {};
            settleType =
              settleTypeConfigId && settleConfigName
                ? { value: settleTypeConfigId, label: settleConfigName }
                : undefined;
            accountNo = settleAccountNo;
          }
        }

        tempDataSource = tempDataSource?.map((item) => {
          return {
            ...item,
            accountId:
              item.tempId === record?.tempId
                ? changed.accountName?.value
                : item.accountId,
            accountNo:
              item.tempId === record?.tempId ? accountNo : item.accountNo,
            accountName:
              item.tempId === record?.tempId
                ? changed.accountName?.label
                : item.accountName,
            settlementType:
              item.tempId === record?.tempId && Boolean(settleType)
                ? settleType
                : item.settlementType,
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
    if (type === 'add' && !value?.length) {
      handleAddRow();
    }
  });

  return (
    <Flex vertical className="w-full gap-xs pt-xxs">
      <Condition visible={!basicDisabled}>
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
        dataSource={value}
        rowSelection={
          basicDisabled
            ? undefined
            : {
                type: 'checkbox',
                columnWidth: ColumnWidth.Checkbox,
                selectedRowKeys,
                onChange: (_, selectedRows) => {
                  setSelectedRows(selectedRows);
                },
              }
        }
        summaryData={[{ key: 'amount', needDecimals: 2 }]}
        scroll={{ y: 200 }}
        rowKey="tempId"
        handleSave={handleSave}
        id={`${isPay ? BillTypeEnum['付款单'] : BillTypeEnum['收款单']}_detailListTable`}
        virtual
      />
    </Flex>
  );
};
