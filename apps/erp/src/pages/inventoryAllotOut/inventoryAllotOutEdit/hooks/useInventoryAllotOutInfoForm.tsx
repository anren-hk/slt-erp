import type { EditableTableColumnType, FormItemConfigDTO } from '@slt/base-ui';
import { inputNumberProps, TableOperationGroup } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import {
  iacUserSelectInputMore,
  basicWarehouseIsQimenOwnerWarehouse,
  tmsUserLogisticsSearchInputMore,
  type DepartmentListAllDTO,
} from '@slt/services';
import { MAX_INPUT_COUNT } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo, type RefObject, useState, useCallback } from 'react';
import type { LossSpillBillDetailListDTO } from '../../type';
import { useMutation } from '@slt/net-query';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const useInventoryReportLossInfoForm = (
  isDetail: boolean,
  isEdit: boolean,
  isQimenOrder: boolean,
  isWarehouse: {
    inWarehouseId: boolean;
    outWarehouseId: boolean;
  },
  telNumber: {
    validateStatus: any;
    help: string;
  },
  departmentOptions: DepartmentListAllDTO[],
  billNoRepeatRef: React.RefObject<string | null>,
  addressSendCascaderRef: RefObject<AddressCascaderRef>,
  addressReceiverCascaderRef: RefObject<AddressCascaderRef>,
  handleDelete: (row: LossSpillBillDetailListDTO) => void,
) => {
  const { costVisible } = useCostAuthContext();
  const [cloudWarehouse, setCloudWarehouse] = useState({
    inWarehouse: false,
    outWarehouse: false,
  });
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  const isCloudWarehouse =
    cloudWarehouse.inWarehouse || cloudWarehouse.outWarehouse;
  const { mutate: getIsCloudWarehouse } = useMutation(
    basicWarehouseIsQimenOwnerWarehouse,
  );

  //根据仓库id获取是不是云仓
  const getWarehouseIsCloud = useCallback(
    async (id: string, direction: 'in' | 'out') => {
      if (!id) {
        return;
      }

      const res = await getIsCloudWarehouse({ id });
      if (res.success) {
        const warehouseInfo = {
          ...(direction === 'in'
            ? {
                inWarehouse: res.data || false,
              }
            : {
                outWarehouse: res.data || false,
              }),
        };
        setCloudWarehouse((pre) => {
          return {
            ...pre,
            ...warehouseInfo,
          };
        });
      }
    },
    [getIsCloudWarehouse],
  );
  const formBasicColumns: FormItemConfigDTO[] = useMemo(() => {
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
        key: 'outWarehouseId',
        type: 'warehouseSelect',
        fieldProps: {
          labelInValue: true,
          disabled: qimenOrderDisabled,
          fieldNames: { label: 'label', value: 'value' },
          params: {
            enable: true,
          },
          onChange: (v: any, option: any) => {
            void getWarehouseIsCloud(v?.value, 'out');
          },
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
          disabled: qimenOrderDisabled,
          labelInValue: true,
          fieldNames: { label: 'label', value: 'value' },
          params: {
            enable: true,
            permission: false,
          },
          onChange: (v: any, option: any) => {
            void getWarehouseIsCloud(v?.value, 'in');
          },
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
    getWarehouseIsCloud,
  ]);

  const formTakeDeliveryColumns: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'receiverUserName',
        type: 'input',
        formItemProps: {
          label: '收货人姓名',
          name: 'receiverUserName',
          rules: isWarehouse.outWarehouseId
            ? [{ required: true, message: '请输入收货人姓名' }]
            : [],
          validateStatus: isWarehouse.outWarehouseId ? undefined : '',
          help: isWarehouse.outWarehouseId ? undefined : '',
        },
        fieldProps: {
          maxLength: 20,
        },
      },
      {
        key: 'receiverUserTel',
        type: 'input',
        formItemProps: {
          label: '手机号',
          name: 'receiverUserTel',
          rules: isWarehouse.outWarehouseId
            ? [
                { required: true, message: '请输入手机号' },
                {
                  pattern: mobileRegexp,
                  message: '手机号格式不正确',
                },
              ]
            : [
                {
                  pattern: mobileRegexp,
                  message: '手机号格式不正确',
                },
              ],
        },
        fieldProps: {
          maxLength: 20,
        },
      },

      {
        key: 'receiverAddressId',
        colProps: { span: 12 },
        formItemProps: {
          label: '省市区',
          name: 'receiverAddressId',
          rules: isWarehouse.outWarehouseId
            ? [{ required: true, message: '请输入详细地址' }]
            : [],
          validateStatus: isWarehouse.outWarehouseId ? undefined : '',
          help: isWarehouse.outWarehouseId ? undefined : '',
        },
        renderFormItem: () => (
          <AddressCascader
            placeholder="请选择地址"
            allowClear
            labelInValue
            ref={addressReceiverCascaderRef}
          />
        ),
      },
      {
        key: 'receiverUserAddress',
        type: 'input',
        formItemProps: {
          label: '详细地址',
          name: 'receiverUserAddress',
          rules: isWarehouse.outWarehouseId
            ? [{ required: true, message: '请输入详细地址' }]
            : [],
          validateStatus: isWarehouse.outWarehouseId ? undefined : '',
          help: isWarehouse.outWarehouseId ? undefined : '',
        },
        fieldProps: {
          maxLength: 200,
        },
      },
    ];
  }, [isWarehouse, telNumber, addressReceiverCascaderRef]);

  const formExpressDeliveryColumns: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'sendUserName',
        type: 'input',
        formItemProps: {
          label: '寄件人姓名',
          name: 'sendUserName',
        },
        fieldProps: {
          maxLength: 200,
        },
      },
      {
        key: 'sendUserTel',
        type: 'input',
        formItemProps: {
          label: '手机号',
          name: 'sendUserTel',
          rules: [
            {
              pattern: mobileRegexp,
              message: '手机号格式不正确',
            },
          ],
        },
        fieldProps: {
          maxLength: 20,
        },
      },
      {
        key: 'sendAddressId',
        colProps: { span: 12 },
        formItemProps: {
          label: '省市区',
          name: 'sendAddressId',
        },
        renderFormItem: () => (
          <AddressCascader
            placeholder="请选择地址"
            allowClear
            labelInValue
            ref={addressSendCascaderRef}
          />
        ),
      },
      {
        key: 'sendUserAddress',
        type: 'input',
        formItemProps: {
          label: '详细地址',
          name: 'sendUserAddress',
        },
        fieldProps: {
          maxLength: 200,
        },
      },
    ];
  }, [addressSendCascaderRef]);

  const formDeliveryColumns: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'shippingMethod',
        type: 'select',
        fieldProps: {
          allowClear: true,
          options: [
            { label: '物流发货', value: 1 },
            { label: '自提', value: 2 },
            { label: '上门取件', value: 3 },
          ],
        },
        formItemProps: {
          label: '交货方式',
          name: 'shippingMethod',
        },
      },
      {
        key: 'logisticsCompanyId',
        type: 'logisticsCompanySelect',
        fieldProps: {
          placeholder: '请选择物流公司',
          allowClear: true,
          labelInValue: true,
          fieldNames: { label: 'label', value: 'value' },
          request: tmsUserLogisticsSearchInputMore,
          params: {
            enable: true,
          },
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
        },
        fieldProps: {
          maxLength: 50,
        },
      },
    ];
  }, []);

  const tableColumns = useMemo<
    EditableTableColumnType<LossSpillBillDetailListDTO>[]
  >(() => {
    return [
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
          max: MAX_INPUT_COUNT,
          disabled: qimenOrderDisabled,
        },
      },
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
  }, [isDetail, qimenOrderDisabled, costVisible, handleDelete]);

  return {
    formBasicColumns,
    formTakeDeliveryColumns,
    formExpressDeliveryColumns,
    formDeliveryColumns,
    tableColumns,
    isCloudWarehouse,
    getWarehouseIsCloud,
  };
};
