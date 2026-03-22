import {
  inputNumberProps,
  type FormInstance,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { retainNumberTwoDecimal, type CommonRecord } from '@slt/base-utils';
import {
  basicSupplierMerchantSelectInputMore,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
  iacUserSelectInputMore,
  tmsUserLogisticsSelectList,
  type DepartmentListAllDTO,
} from '@slt/services';
import { maxInputDecimal, maxInputDecimalValidator } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';

const commonFormItemProps = {
  rules: [
    {
      validator: maxInputDecimalValidator,
    },
  ],
};

/**基本信息 */
export const getBaseInfoConfigs = (props: {
  isEdit: boolean;
  isQimenOrder: boolean;
  billNoRepeatRef: React.RefObject<string | null>;
  departmentOptions: DepartmentListAllDTO[];
  getWarehouseIsCloud: (id: string) => Promise<void>;
}): FormItemConfigDTO[] => {
  const {
    billNoRepeatRef,
    departmentOptions,
    isEdit,
    isQimenOrder,
    getWarehouseIsCloud,
  } = props;
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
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
      key: 'supplierId',
      type: 'supplierSelect',
      fieldProps: {
        placeholder: '请选择供应商',
        allowClear: false,
        labelInValue: true,
        params: {
          enable: true,
        },
        fieldNames: { label: 'label', value: 'value' },
        request: basicSupplierMerchantSelectInputMore,
      },
      formItemProps: {
        label: '供应商',
        name: 'supplierId',
        rules: [{ required: true, message: '请选择供应商' }],
      },
    },
    {
      key: 'warehouseId',
      type: 'warehouseSelect',
      fieldProps: {
        placeholder: '请选择仓库',
        allowClear: true,
        labelInValue: true,
        params: {
          enable: true,
        },
        onChange: (v: CommonRecord, option: CommonRecord) => {
          getWarehouseIsCloud(v.value);
        },
        fieldNames: { label: 'label', value: 'value' },
        disabled: qimenOrderDisabled,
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
      key: 'expectedArrivalTime', // 采购订单特有字段
      type: 'datePicker',
      fieldProps: {
        format: 'YYYY-MM-DD',
      },
      formItemProps: {
        label: '预计到货日期',
        name: 'expectedArrivalTime',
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
        max: 200,
        showCount: true,
        maxLength: 200,
      },
    },
  ];
};

/**财务信息，TODO 本期v1.3需求 不支持预付，所有没有财务数据。先保留后续大概率要加上 */
export const getFinanceInfoConfigs = (props: {
  /**仅详情 */
  isDetail: boolean;
  form: FormInstance;
  /**供应商可用预付款总额 */
  accountAdvanceAmount: number;
  /**剩余可用预付款总额 */
  restAdvancePayment: number;
}): FormItemConfigDTO[] => {
  const { form } = props;
  return [
    {
      key: 'discountTotalAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
        disabled: true,
        placeholder: '',
      },
      formItemProps: {
        label: '本单应付',
        name: 'discountTotalAmount',
        initialValue: 0,
        ...commonFormItemProps,
      },
    },
    {
      key: 'paymentAccount',
      type: 'bankAccountSelect',
      fieldProps: {
        placeholder: '请选择付款账户',
        allowClear: true,
        request: financeSettleAccountSelectInput,
      },
      formItemProps: {
        label: '付款账户',
        name: 'paymentAccount',
        rules: [
          {
            validator: async (_, value) => {
              /**付款金额 */
              const paymentAmount = form.getFieldValue('paymentAmount') || 0;
              if (Number(paymentAmount) > 0 && !value) {
                return Promise.reject('请选择付款账户');
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'settlementType',
      type: 'settlementMethodSelect',
      fieldProps: {
        placeholder: '请选择结算方式',
        allowClear: true,
        request: financeSettleTypeConfigSelectInput,
      },
      formItemProps: {
        label: '结算方式',
        name: 'settlementType',
      },
    },
    {
      key: 'paymentAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        label: '付款金额',
        name: 'paymentAmount',
        initialValue: 0,
        rules: [
          {
            validator: async (_, value: number) => {
              /**本单应付金额 */
              const discountTotalAmount = form.getFieldValue(
                'discountTotalAmount',
              );
              const advancePayment = form.getFieldValue('advancePayment') || 0;
              if (
                !isNil(value) &&
                !isNil(discountTotalAmount) &&
                !isNil(advancePayment)
              ) {
                const total = retainNumberTwoDecimal(
                  Number(value) + Number(advancePayment),
                );
                if (total > discountTotalAmount) {
                  return Promise.reject(
                    '付款金额和使用预付款金额总和不得大于本单应付金额',
                  );
                }
              }

              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'billArrears',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
        disabled: true,
        placeholder: '',
      },
      formItemProps: {
        label: '本单欠款',
        name: 'billArrears',
        initialValue: 0,
        ...commonFormItemProps,
      },
    },
  ];
};
