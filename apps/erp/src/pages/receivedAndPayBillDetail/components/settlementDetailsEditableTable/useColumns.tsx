import { Form, type EditableTableProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { maxInputPrice } from '@slt/utils';
import { toNumber } from 'lodash-es';
import { useMemo } from 'react';

export const useColumns = (props: {
  isViewMode: boolean;
  isAddMode: boolean;
  isPay?: boolean;
}) => {
  const { isViewMode, isAddMode } = props;

  const columns = useMemo((): EditableTableProps<
    Record<string, CommonRecord>
  >['columns'] => {
    return [
      {
        width: 'billNo',
        title: '单据编码',
        key: 'businessBillNo',
        editable: false,
        ellipsis: true,
        batchCopy: true,
        rowCopy: true,
      },
      {
        title: '单据类型',
        key: 'billTypeName',
        editable: false,
      },
      {
        width: 'time',
        title: '单据日期',
        key: 'businessBillTime',
        editable: false,
      },

      {
        width: 'billNo',
        title: '原始订单号',
        key: 'resourcePlatformBillNo',
        editable: false,
        batchCopy: true,
        rowCopy: true,
      },

      {
        width: 'billNo',
        title: '关联售后订单号',
        key: 'relatedAfterOrderNo',
        editable: false,
        batchCopy: true,
        rowCopy: true,
      },

      {
        width: 200,
        title: '单据金额',
        key: 'receiveAmount',
        editable: false,
      },
      ...(isAddMode
        ? [
            {
              width: 200,
              title: '已结算金额',
              key: 'currentReceivedAmount',
              editable: false,
            },
            {
              width: 200,
              title: '待结算金额',
              key: 'arrearsAmount',
              editable: false,
            },
          ]
        : []),
      {
        width: 'action',
        title: '本次结算金额',
        key: 'settlementAmount',
        valueType: 'inputNumber',
        formItemProps: {
          rules: [{ required: true, message: '请输入本次结算金额' }],
          validateTrigger: ['onChange', 'onBlur'],
          style: { width: '100%' },
        },
        fieldProps: {
          precision: 2,
          stringMode: true,
          max: maxInputPrice,
          disabled: isViewMode,
        },
      },
      ...(isAddMode
        ? [
            {
              width: 200,
              title: '待结算余额',
              key: 'waitSettlementAmount',
              renderFormItem: (record) => {
                return <WaitSettlementAmountFormItem record={record} />;
              },
            },
          ]
        : []),
      {
        width: 200,
        title: '店铺',
        key: 'shopName',
        editable: false,
      },
      {
        width: 'billNo',
        title: '内部订单号',
        key: 'resourceBillNo',
        editable: false,
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: 'billNo',
        title: '线上交易单号',
        key: 'resourceOnlineBillNo',
        editable: false,
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: 200,
        title: '业务员',
        key: 'salesManName',
        editable: false,
      },
      {
        width: 200,
        title: '部门',
        key: 'departmentName',
        editable: false,
      },
      {
        width: 200,
        title: '单据备注',
        key: 'remark',
        ellipsis: true,
        editable: false,
      },
    ];
  }, [isAddMode, isViewMode]);

  return { columns };
};

export const WaitSettlementAmountFormItem = ({
  record,
}: {
  record?: CommonRecord;
}) => {
  const form = Form.useFormInstance<{ settlementAmount?: number }>();

  const settlementAmount = Form.useWatch('settlementAmount', form);

  return toNumber(
    (
      toNumber(record?.arrearsAmount ?? 0) -
      toNumber(toNumber(settlementAmount ?? 0).toFixed(2))
    ).toFixed(2),
  ).toFixed(2);
};
