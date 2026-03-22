import React, { useCallback, useMemo } from 'react';
import {
  ColumnWidth,
  EditableTable,
  type EditableTableColumnType,
  Flex,
  type EditableTableRef,
  type NewFormInstance,
} from '@slt/base-ui';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import { isNil } from 'lodash-es';
import {
  formatBillAmount,
  maxInputPrice,
  negativeInputPrice,
} from '@slt/utils';
import type { AdjustmentBillFormValues } from './AdjustmentBillForm.type';
import type { AdjustmentBillAdjustDetailDTO } from '@slt/services';

type Props = {
  type: string;
  form: NewFormInstance<AdjustmentBillFormValues>;
  receiptTypeText: string;
  editableTableRef?: React.RefObject<EditableTableRef>;
  value?: CommonRecord[];
  onChange?: (value?: CommonRecord[]) => void;
};

export const DetailInfoEditableTable = (props: Props) => {
  const {
    type,
    form,
    receiptTypeText,
    editableTableRef,
    value = [],
    onChange,
  } = props;
  const disabled = useMemo(() => type === 'detail', [type]);

  /** 修改调账金额 */
  const handleAmountChange = useCallback(
    (amount?: number) => {
      const newAmount = Number(amount) || 0;
      const { detailData = [] } = form.getFieldsValue();
      const beforeAmount = Number(detailData[0]?.beforeAmount) || 0;
      const newAfterAmount = Number(beforeAmount) + newAmount; // 调账后余额 = 调账前金额 + 调账金额
      const newDetailData = [
        { ...detailData[0], afterAmount: formatBillAmount(newAfterAmount) },
      ];
      form.setFieldsValue({ detailData: newDetailData });
    },
    [form],
  );

  /** 修改调账后余额 */
  const handleAfterAmountChange = useCallback(
    (afterAmount?: number) => {
      const newAfterAmount = Number(afterAmount) || 0;
      const { detailData = [] } = form.getFieldsValue();
      const beforeAmount = Number(detailData[0]?.beforeAmount) || 0;
      const newAmount = newAfterAmount - Number(beforeAmount); // 调账金额 = 调账后金额 - 调账前金额
      const newDetailData = [
        { ...detailData[0], amount: formatBillAmount(newAmount) },
      ];
      form.setFieldsValue({ detailData: newDetailData });
    },
    [form],
  );

  const columns = useMemo(
    (): EditableTableColumnType<AdjustmentBillAdjustDetailDTO>[] => [
      {
        key: 'beforeAmount',
        title: `调账前应${receiptTypeText}余额`,
        editable: false,
        width: ColumnWidth.Action,
      },
      {
        key: 'amount',
        width: ColumnWidth.Action,
        titleRender: () => (
          <Flex gap={2}>
            <span className="text-red">*</span>调账金额
          </Flex>
        ),
        valueType: 'inputNumberPrice',
        formItemProps: {
          style: { width: '100%' },
          rules: [
            {
              validator: (_, value) => {
                if (toNumber(value) === 0) {
                  return Promise.reject(new Error('金额不能为0'));
                } else if (isNil(value) || value === '') {
                  return Promise.reject(new Error('请输入'));
                }
                return Promise.resolve();
              },
            },
          ],
        },
        fieldProps: {
          disabled,
          max: maxInputPrice,
          min: negativeInputPrice,
          onChange: handleAmountChange,
        },
      },
      {
        key: 'afterAmount',
        width: ColumnWidth.Action,
        titleRender: () => (
          <Flex gap={2}>
            <span className="text-red">*</span>调账后应{receiptTypeText}余额
          </Flex>
        ),
        valueType: 'inputNumberPrice',
        formItemProps: {
          style: { width: '100%' },
          rules: [
            {
              validator: (_, value) => {
                if (isNil(value) || value === '') {
                  return Promise.reject(new Error('请输入'));
                }
                return Promise.resolve();
              },
            },
          ],
        },
        fieldProps: {
          disabled,
          max: maxInputPrice,
          min: negativeInputPrice,
          onChange: handleAfterAmountChange,
        },
      },
      {
        key: 'remark',
        title: '明细备注',
        valueType: 'input',
        width: ColumnWidth.Action,
        fieldProps: {
          disabled,
          maxLength: 200,
        },
        formItemProps: {
          style: { width: '100%' },
        },
      },
    ],
    [disabled, handleAfterAmountChange, handleAmountChange, receiptTypeText],
  );

  return (
    <EditableTable
      id="adjustmentBillDetailInfoTable"
      rowKey="key"
      resizableHeader
      ref={editableTableRef}
      virtual={false}
      columns={columns}
      dataSource={value}
      pagination={false}
      handleSave={(_, list) => onChange?.(list ?? [])}
      showIndex
    />
  );
};
