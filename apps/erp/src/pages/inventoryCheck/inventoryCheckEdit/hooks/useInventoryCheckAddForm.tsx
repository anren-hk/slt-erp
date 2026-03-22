import type { EditableTableColumnType, FormItemConfigDTO } from '@slt/base-ui';
import { inputNumberProps, TableOperationGroup } from '@slt/base-ui';
import {
  iacUserSelectInputMore,
  type DepartmentListAllDTO,
  type InventoryCheckGoodsDetailDTO,
} from '@slt/services';
import { maxInputDecimal } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo } from 'react';

export const useInventoryCheckAddForm = (
  isDetail: boolean,
  isEdit: boolean,
  isQimenOrder: boolean,
  isCouldDraftEdit: boolean,
  departmentOptions: DepartmentListAllDTO[],
  billNoRepeatRef: React.RefObject<string | null>,
  handleDelete: (row: InventoryCheckGoodsDetailDTO) => void,
  onChangeWarehouseId: (value: string) => void,
) => {
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  const formColumns: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        type: 'input',
        fieldProps: {
          maxLength: 20,
          disabled: qimenOrderDisabled,
        },
        formItemProps: {
          label: '盘点单号',
          name: 'billNo',
          rules: [
            { required: true, message: '请输入盘点单号' },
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
        },
        formItemProps: {
          label: '盘点日期',
          name: 'billDateTime',
          rules: [{ required: true, message: '请选择单据日期' }],
          initialValue: dayjs(),
        },
      },

      {
        key: 'warehouseId',
        type: 'warehouseSelect',
        fieldProps: {
          allowClear: true,
          labelInValue: true,
          disabled: qimenOrderDisabled,
          onChange: (obj: { value: string }) => {
            onChangeWarehouseId(obj?.value);
          },
          params: {
            enable: true,
            filterOwnerEnableWarehouse: true,
          },
          fieldNames: { label: 'label', value: 'value' },
        },
        formItemProps: {
          label: '盘点仓库',
          name: 'warehouseId',
          rules: [{ required: true, message: '请输入盘点仓库' }],
        },
      },

      {
        key: 'takeUserId',
        type: 'staffSelect',
        fieldProps: {
          allowClear: true,
          labelInValue: true,
          params: {
            enable: true,
          },
          placeholder: '请选择盘点人',
          fieldNames: { label: 'label', value: 'value' },
          request: iacUserSelectInputMore,
        },
        formItemProps: {
          label: '盘点人',
          name: 'takeUserId',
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
          disabled: isDetail,
        },
      },
    ];
  }, [
    qimenOrderDisabled,
    departmentOptions,
    isDetail,
    billNoRepeatRef,
    onChangeWarehouseId,
  ]);

  const tableColumns = useMemo(() => {
    const columns: EditableTableColumnType<InventoryCheckGoodsDetailDTO>[] = [
      {
        title: '序号',
        dataIndex: 'rowIndex',
        key: 'rowIndex',
        editable: false,
        render: (_, idx) => Number(idx || 0) + 1,
      },

      {
        width: 'common',
        title: '商品编码',
        dataIndex: 'goodsCode',
        key: 'goodsCode',
        editable: false,
      },

      {
        width: 'common',
        title: '商品名称',
        dataIndex: 'goodsName',
        key: 'goodsName',
        editable: false,
      },
      {
        width: 'common',
        title: '规格编码',
        key: 'skuCode',
        dataIndex: 'skuCode',
        editable: false,
      },
      {
        width: 'common',
        title: '规格名称',
        key: 'skuName',
        dataIndex: 'skuName',
        editable: false,
      },
      {
        width: 'common',
        title: '实际库存',
        key: 'actualStock',
        dataIndex: 'actualStock',
        editable: false,
        render: (record) => {
          return record.actualStock ? record.actualStock : 0;
        },
      },
      {
        width: 'common',
        title: '盘点数量',
        batchModify: !isDetail,
        key: 'num',
        dataIndex: 'num',
        valueType: 'inputNumber',
        formItemProps: {
          rules: [{ required: true, message: '请输入盘点数量' }],
          validateTrigger: ['onChange', 'onBlur'],
        },
        fieldProps: {
          ...inputNumberProps.int,
          min: 0,
          max: maxInputDecimal,
          disabled: qimenOrderDisabled,
        },
      },
      {
        width: 'common',
        title: '盈亏数量',
        key: 'stockDifference',
        dataIndex: 'stockDifference',
        editable: false,
      },
      {
        width: 'common',
        title: '备注',
        key: 'remark',
        dataIndex: 'remark',
        fieldProps: {
          maxLength: 200,
        },
      },
      {
        width: 'common',
        fixed: 'right',
        title: '操作',
        key: 'actions',
        render: (record: InventoryCheckGoodsDetailDTO) => {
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
                  key: 'edit',
                  show: !(isDetail || isCouldDraftEdit || qimenOrderDisabled),
                },
              ]}
            />
          );
        },
      },
    ];

    return columns;
  }, [isDetail, qimenOrderDisabled, isCouldDraftEdit, handleDelete]);

  return {
    formColumns,
    tableColumns,
  };
};
