import {
  inputNumberProps,
  TableOperationGroup,
  type EditableTableProps,
} from '@slt/base-ui';
import type { TransferBillDetailListVO } from '@slt/services';
import { MAX_INPUT_COUNT, maxInputFourDecimal } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { withColumnCostAuth, withSummaryCostAuth } from '@/utils/globalAuth';

type ColumnsType = EditableTableProps<TransferBillDetailListVO>['columns'];

export const useGetColumns = (props: {
  isDetail: boolean;
  isEdit: boolean;
  isQimenOrder: boolean;
  handleDelete: (row: TransferBillDetailListVO) => void;
}) => {
  const { isDetail, isEdit, isQimenOrder, handleDelete } = props;
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  const { costVisible } = useCostAuthContext();
  const columns = useMemo<ColumnsType>(() => {
    return [
      {
        title: '序号',
        key: 'rowIndex',
        editable: false,
        render: (_, idx) => Number(idx || 0) + 1,
      },

      {
        width: 'billNo',
        title: '商品编码',
        key: 'goodsCode',
        editable: false,
      },

      {
        title: '商品名称',
        key: 'goodsName',
        editable: false,
      },
      {
        title: '规格编码',
        key: 'skuCode',
        editable: false,
      },
      {
        title: '规格名称',
        key: 'skuName',
        editable: false,
      },
      {
        title: 'ISBN',
        key: 'isbn',
        editable: false,
      },
      {
        title: '出版社',
        key: 'publisherName',
        editable: false,
      },
      {
        title: '定价',
        key: 'pricingPrice',
        editable: false,
      },
      {
        title: '品牌',
        key: 'brandName',
        editable: false,
      },
      {
        title: '数量',
        batchModify: !isDetail,
        key: 'num',
        valueType: 'inputNumber',
        formItemProps: {
          rules: [
            {
              required: true,
              message: '请输入数量',
            },
          ],
          validateTrigger: ['onChange', 'onBlur'],
        },
        fieldProps: {
          ...inputNumberProps.int,
          min: 1,
          max: MAX_INPUT_COUNT,
          disabled: qimenOrderDisabled,
        },
      },
      {
        title: '成本单价',
        key: 'costAmount',
        fieldProps: {
          ...inputNumberProps.fourDecimalsWeight,
          min: 0,
          max: maxInputFourDecimal,
        },
        editable: false,
        render: (record) => {
          const { costAmount } = record || {};
          return !isNil(costAmount) ? Number(costAmount).toFixed(4) : null;
        },
      },
      {
        title: '成本金额',
        key: 'totalCostAmount',
        editable: false,
      },
      {
        width: 'remark',
        title: '明细备注',
        key: 'remark',

        fieldProps: {
          maxLength: 200,
        },
      },
      {
        width: 'action',
        fixed: 'right',
        title: '操作',
        key: 'actions',
        render: (record: TransferBillDetailListVO) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <a
                      onClick={() => {
                        handleDelete(record);
                      }}
                    >
                      删除
                    </a>
                  ),
                  key: 'del',
                  show: !(isDetail || qimenOrderDisabled),
                },
              ]}
            />
          );
        },
      },
    ];
  }, [isDetail, qimenOrderDisabled, handleDelete]);

  const columnsWithCostAuth = useMemo(() => {
    return withColumnCostAuth(columns, {
      costAuthKeys: ['costAmount', 'totalCostAmount'],
      costVisible,
    });
  }, [columns, costVisible]);

  const summaryDataWithCostAuth = useMemo(() => {
    return withSummaryCostAuth(
      [
        {
          key: 'num',
        },
        {
          key: 'totalCostAmount',
          needDecimals: 2,
        },
      ],
      {
        costAuthKeys: ['totalCostAmount'],
        costVisible,
      },
    );
  }, [costVisible]);

  return { columns: columnsWithCostAuth, summaryData: summaryDataWithCostAuth };
};
