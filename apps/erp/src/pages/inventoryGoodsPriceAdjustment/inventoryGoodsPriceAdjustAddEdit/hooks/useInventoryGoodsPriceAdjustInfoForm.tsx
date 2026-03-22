import type { EditableTableColumnType, FormItemConfigDTO } from '@slt/base-ui';
import {
  BatchModify,
  Flex,
  inputNumberProps,
  TableOperationGroup,
  Typography,
} from '@slt/base-ui';
import {
  iacUserSelectInputMore,
  type DepartmentListAllDTO,
} from '@slt/services';
import { maxInputDecimal } from '@slt/utils';
import dayjs from 'dayjs';
import { useCallback, useMemo } from 'react';
import type { InventoryGoodsPriceAdjustDetailListDTO } from '../../type';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const useInventoryGoodsPriceAdjustInfoForm = (
  isDetail: boolean,
  departmentOptions: DepartmentListAllDTO[],
  billNoRepeatRef: React.RefObject<string | null>,
  handleDelete: (row: InventoryGoodsPriceAdjustDetailListDTO) => void,
  handleBatchModify: (name: string, value?: number) => void,
) => {
  const { costVisible } = useCostAuthContext();

  const inventoryCheckNumberTitleRender = useCallback((): React.ReactNode => {
    if (isDetail) {
      return '调整后单价';
    } else {
      return (
        <BatchModify
          fieldProps={{
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          }}
          handleSubmit={(value) => handleBatchModify('adjustCostAmount', value)}
        >
          <Flex>
            <Typography.Text strong className="required_col" />
            调整后单价
          </Flex>
        </BatchModify>
      );
    }
  }, [isDetail, handleBatchModify]);

  const formBasicColumns: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'billNo',
        type: 'input',
        fieldProps: {
          maxLength: 20,
        },
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
          rules: [
            { required: true, message: '请输入单据编号' },
            () => ({
              validator(_, value) {
                if (!value || !billNoRepeatRef.current) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error(billNoRepeatRef.current));
              },
            }),
          ],
        },
      },
      {
        key: 'billDateTime',
        type: 'datePicker',
        fieldProps: {
          showTime: true,
          needMinDate: true,
          disabled: true,
        },
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
          rules: [{ required: true, message: '请选择单据日期' }],
          initialValue: dayjs(),
        },
      },

      {
        key: 'warehouseId',
        type: 'warehouseSelect',
        fieldProps: {
          labelInValue: true,
          fieldNames: { label: 'label', value: 'value' },
          params: {
            enable: true,
          },
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseId',
          rules: [{ required: true, message: '请选择仓库' }],
        },
      },

      {
        key: 'salesManId',
        type: 'staffSelect',
        fieldProps: {
          allowClear: true,
          labelInValue: true,
          params: {
            enable: true,
          },
          placeholder: '请选择业务员',
          fieldNames: { label: 'label', value: 'value' },
          request: iacUserSelectInputMore,
        },
        formItemProps: {
          label: '业务员',
          name: 'salesManId',
        },
      },
      {
        key: 'departmentId',
        type: 'cascader',
        fieldProps: {
          placeholder: '请选择部门',
          allowClear: true,
          changeOnSelect: true,
          fieldNames: { label: 'title', value: 'key' },
          options: departmentOptions,
        },
        formItemProps: {
          label: '部门',
          name: 'departmentId',
        },
      },
      {
        key: 'remark',
        type: 'textarea',
        formItemProps: {
          label: '单据备注',
          name: 'remark',
        },
        fieldProps: {
          maxLength: 200,
        },
      },
    ];
  }, [departmentOptions, billNoRepeatRef]);

  const tableColumns = useMemo(() => {
    const columns: EditableTableColumnType<InventoryGoodsPriceAdjustDetailListDTO>[] =
      [
        {
          title: '序号',
          dataIndex: 'rowIndex',
          key: 'rowIndex',
          editable: false,
          render: (_, idx) => Number(idx || 0) + 1,
        },

        {
          width: 'remark',
          title: '商品编码',
          dataIndex: 'goodsCode',
          key: 'goodsCode',
          editable: false,
        },

        {
          width: 'remark',
          title: '商品名称',
          dataIndex: 'goodsName',
          key: 'goodsName',
          editable: false,
        },
        {
          width: 'remark',
          title: '规格编码',
          key: 'skuCode',
          dataIndex: 'skuCode',
          editable: false,
        },
        {
          width: 'remark',
          title: '规格名称',
          key: 'skuName',
          dataIndex: 'skuName',
          editable: false,
        },
        {
          width: 'remark',
          title: '调整后单价',
          titleRender: inventoryCheckNumberTitleRender,
          key: 'adjustCostAmount',
          dataIndex: 'adjustCostAmount',
          valueType: 'inputNumberWithAuth',
          formItemProps: {
            rules: [
              {
                required: true,
                message: '请输入调整后单价',
              },
            ],
            validateTrigger: ['onChange', 'onBlur'],
          },
          fieldProps: {
            min: 0,
            max: maxInputDecimal,
            scene: 'unitPrice',
          },
        },
        createCostAuthColumn(
          {
            width: 'remark',
            title: '调整前单价',
            key: 'originalCostAmount',
            dataIndex: 'originalCostAmount',
            editable: false,
          },
          costVisible,
        ),
        {
          width: 'remark',
          title: '明细备注',
          key: 'remark',
          dataIndex: 'remark',
          fieldProps: {
            maxLength: 200,
          },
        },
        {
          width: 'action',
          fixed: 'right',
          title: '操作',
          key: 'actions',
          render: (record: InventoryGoodsPriceAdjustDetailListDTO) => {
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
                    show: !isDetail,
                  },
                ]}
              />
            );
          },
        },
      ];

    return columns;
  }, [inventoryCheckNumberTitleRender, costVisible, isDetail, handleDelete]);

  return {
    formBasicColumns,
    tableColumns,
  };
};
