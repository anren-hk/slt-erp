import type {
  EditableTableColumnType,
  FormItemConfigDTO,
  NewFormInstance,
} from '@slt/base-ui';
import {
  EllipsisOutlined,
  inputNumberProps,
  TableOperationGroup,
} from '@slt/base-ui';
import {
  iacUserSelectInputMore,
  tmsUserLogisticsSelectList,
  type DepartmentListAllDTO,
  type GoodsDetail,
} from '@slt/services';
import { BillTypeEnum, maxInputDecimal } from '@slt/utils';
import { AddGoodsSkuFromOrderModal, InputMore } from '@/components/biz';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import type {
  LossSpillBillDetailListDTO,
  LossSpillBillFormValues,
} from '../../type';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { numberUpperLowerCaseRegexp } from '@slt/base-utils';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const useInventoryAllotInInfoForm = (
  form: NewFormInstance<LossSpillBillFormValues>,
  isDetail: boolean,
  isEdit: boolean,
  isQimenOrder: boolean,
  departmentOptions: DepartmentListAllDTO[],
  billNoRepeatRef: React.RefObject<string | null>,
  handleDelete: (row: LossSpillBillDetailListDTO) => void,
  onSelectedGoods: (
    list: SaleBillDetailDTO[],
    selectBillRows: { billNo?: string }[],
  ) => void,
) => {
  const { costVisible } = useCostAuthContext();
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  const formColumns: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'billNo',
        type: 'input',
        fieldProps: {
          maxLength: 20,
          disabled: qimenOrderDisabled,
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
        },
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
          rules: [{ required: true, message: '请选择单据日期' }],
          initialValue: dayjs(),
        },
      },
      {
        key: 'transferOutBillNo',
        fieldProps: {
          allowClear: true,
          disabled: qimenOrderDisabled,
        },
        formItemProps: {
          label: '关联调拨出库单',
          name: 'transferOutBillNo',
          rules: [{ required: true, message: '请选择关联调拨出库单' }],
          className: 'mb-sm',
          labelCol: { span: 7 },
        },
        renderFormItem: () => (
          <InputMore
            inputProps={{
              disabled: qimenOrderDisabled,
            }}
            modalContent={() => (
              <AddGoodsSkuFromOrderModal
                title="调拨出库单选择"
                billType={BillTypeEnum.调拨入库单}
                onSelectedBillsChange={(v: GoodsDetail[]) => {
                  const {
                    id,
                    billNo,
                    inWarehouseId,
                    inWarehouseName,
                    outWarehouseId,
                    outWarehouseName,
                    logisticsCompanyId,
                    logisticsCompanyName,
                    logisticsNo,
                  } = v[0];
                  form.setFieldsValue({
                    transferOutBillId: id,
                    transferOutBillNo: billNo,
                    inWarehouseId: inWarehouseId
                      ? { label: inWarehouseName, value: inWarehouseId }
                      : undefined,
                    outWarehouseId: outWarehouseId
                      ? { label: outWarehouseName, value: outWarehouseId }
                      : undefined,
                    logisticsCompanyId: logisticsCompanyId
                      ? {
                          label: logisticsCompanyName,
                          value: logisticsCompanyId,
                        }
                      : undefined,
                    logisticsNo: logisticsNo,
                  });
                }}
                onSelectedGoodsChange={(v, selectBillRows) => {
                  onSelectedGoods?.(v, selectBillRows);
                }}
                trigger={<EllipsisOutlined />}
              />
            )}
          />
        ),
      },

      {
        key: 'outWarehouseId',
        type: 'warehouseSelect',
        fieldProps: {
          labelInValue: true,
          fieldNames: { label: 'label', value: 'value' },
          params: {
            enable: true,
            permission: false,
          },
          disabled: true,
        },
        formItemProps: {
          label: '调出仓库',
          name: 'outWarehouseId',
          rules: [{ required: true, message: '请选择仓库' }],
        },
      },
      {
        key: 'inWarehouseId',
        type: 'warehouseSelect',
        fieldProps: {
          labelInValue: true,
          fieldNames: { label: 'label', value: 'value' },
          params: {
            enable: true,
          },
          disabled: true,
        },
        formItemProps: {
          label: '调入仓库',
          name: 'inWarehouseId',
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
        key: 'logisticsCompanyId',
        type: 'logisticsCompanySelect',
        fieldProps: {
          placeholder: '请选择物流公司',
          allowClear: true,
          labelInValue: true,
          request: tmsUserLogisticsSelectList,
        },
        formItemProps: {
          label: '物流公司',
          name: 'logisticsCompanyId',
        },
      },
      {
        key: 'logisticsNo',
        type: 'input',
        formItemProps: {
          label: '物流单号',
          name: 'logisticsNo',
          rules: [
            {
              pattern: numberUpperLowerCaseRegexp,
              message: '请输入正确格式的物流单号',
            },
          ],
        },
        fieldProps: {
          maxLength: 50,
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
  }, [
    qimenOrderDisabled,
    departmentOptions,
    billNoRepeatRef,
    form,
    onSelectedGoods,
  ]);

  const tableColumns = useMemo(() => {
    const columns: EditableTableColumnType<LossSpillBillDetailListDTO>[] = [
      {
        title: '序号',
        dataIndex: 'rowIndex',
        key: 'rowIndex',
        editable: false,
        render: (_, idx) => Number(idx || 0) + 1,
      },

      {
        title: '商品编码',
        dataIndex: 'goodsCode',
        key: 'goodsCode',
        width: 200,
        editable: false,
      },

      {
        title: '商品名称',
        dataIndex: 'goodsName',
        key: 'goodsName',
        width: 120,
        editable: false,
      },
      {
        title: '规格编码',
        key: 'skuCode',
        dataIndex: 'skuCode',
        width: 120,
        editable: false,
      },
      {
        title: '规格名称',
        key: 'skuName',
        dataIndex: 'skuName',
        width: 120,
        editable: false,
      },
      {
        title: 'ISBN',
        key: 'isbn',
        dataIndex: 'isbn',
        width: 120,
        editable: false,
      },
      {
        title: '出版社',
        key: 'publisherName',
        dataIndex: 'publisherName',
        width: 120,
        editable: false,
      },
      {
        title: '定价',
        key: 'pricingPrice',
        dataIndex: 'pricingPrice',
        width: 120,
        editable: false,
      },
      {
        title: '品牌',
        key: 'brandName',
        dataIndex: 'brandName',
        width: 120,
        editable: false,
      },
      {
        title: '数量',
        batchModify: !isDetail,
        key: 'num',
        dataIndex: 'num',
        width: 120,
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
          max: maxInputDecimal,
          disabled: qimenOrderDisabled,
        },
      },
      // ...showOutNum(isDetail),
      createCostAuthColumn(
        {
          title: '成本单价',
          key: 'costAmount',
          dataIndex: 'costAmount',
          width: 120,
          editable: false,
        },
        costVisible,
      ),
      createCostAuthColumn(
        {
          title: '成本金额',
          key: 'totalCostAmount',
          dataIndex: 'totalCostAmount',
          width: 120,
          editable: false,
        },
        costVisible,
      ),
      {
        title: '明细备注',
        key: 'remark',
        dataIndex: 'remark',
        width: 120,
        fieldProps: {
          maxLength: 200,
        },
      },
      {
        fixed: 'right',
        width: 120,
        title: '操作',
        key: 'actions',
        render: (record: LossSpillBillDetailListDTO) => {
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

    return columns;
  }, [isDetail, qimenOrderDisabled, costVisible, handleDelete]);

  return {
    formColumns,
    tableColumns,
  };
};
