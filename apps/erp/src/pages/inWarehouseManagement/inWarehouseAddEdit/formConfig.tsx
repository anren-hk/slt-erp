import type { PurchaseReturnBillDetailInfo } from '@/pages/procurementReturnDetail/types';
import {
  inputNumberProps,
  type FormInstance,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import {
  numberUpperLowerCaseRegexp,
  retainNumberTwoDecimal,
} from '@slt/base-utils';
import {
  basicSupplierMerchantSelectInput,
  basicSupplierMerchantSelectInputMore,
  billQueryPurchaseBusinessTypes,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
  iacUserSelectInputMore,
  publisherMerchantSelect,
  tmsUserLogisticsSelectList,
  type DepartmentListAllDTO,
  type PurchaseConfigSaveParams,
} from '@slt/services';
import {
  BillBusinessType,
  maxInputDecimal,
  maxInputDecimalValidator,
  TenantQueryNamePrintingType,
} from '@slt/utils';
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
  defaultBusinessType: BillBusinessType;
  businessType?: BillBusinessType;
  purchaseData?: PurchaseConfigSaveParams;
  warehouseInfo: any;
  billNoRepeatRef: React.RefObject<string | null>;
  departmentOptions: DepartmentListAllDTO[];
  isEdit: boolean;
  isQimenOrder: boolean;
  type: string;
}): FormItemConfigDTO[] => {
  const {
    billNoRepeatRef,
    departmentOptions,
    isQimenOrder,
    businessType,
    purchaseData,
    defaultBusinessType,
    type,
    isEdit,
  } = props;
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  return [
    {
      key: 'businessType',
      type: 'apiSelect',
      fieldProps: {
        disabled: true,
        request: billQueryPurchaseBusinessTypes,
      },
      formItemProps: {
        label: '业务类型',
        name: 'businessType',
        rules: [{ required: true, message: '请选择业务类型' }],
        initialValue: defaultBusinessType,
      },
    },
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
        // disabledDate: (current: any) =>
        //   current && current < dayjs().startOf('day'),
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
        labelInValue: true,
        allowClear: false,
        request:
          businessType === BillBusinessType.入库印刷协同
            ? publisherMerchantSelect
            : basicSupplierMerchantSelectInputMore,
        params:
          businessType === BillBusinessType.入库印刷协同
            ? {
                enable: true,
                searchKey: '',
              }
            : {
                enable: true,
              },
        fieldNames:
          businessType === BillBusinessType.入库印刷协同
            ? { label: 'key', value: 'value' }
            : { label: 'label', value: 'value' },
      },
      formItemProps: {
        label: '供应商',
        name: 'supplierId',
        rules: [{ required: true, message: '请选择供应商' }],
      },
    },
    ...(purchaseData?.printCoordination &&
    businessType === BillBusinessType.入库印刷协同 &&
    type === 'detail'
      ? [
          {
            type: 'supplierSelect',
            key: 'bizUserId',
            formItemProps: {
              label: '业务对象',
              name: 'bizUserId',
            },
            fieldProps: {
              request: basicSupplierMerchantSelectInput,
              params: {
                supplierType: 2,
                merchantSupplierTypeList: [TenantQueryNamePrintingType.印刷厂],
              },
            },
          },
        ]
      : []),
    {
      key: 'warehouseId',
      type: 'warehouseSelect',
      fieldProps: {
        placeholder: '请选择仓库',
        allowClear: true,
        labelInValue: true,
        params: {
          ...(isQimenOrder
            ? {}
            : {
                enable: true,
                filterOwnerEnableWarehouse: true,
              }),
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
        showCount: true,
      },
    },
  ];
};

/**财务信息 */
export const getFinanceInfoConfigs = (props: {
  /**仅详情 */
  isDetail: boolean;
  form: FormInstance<PurchaseReturnBillDetailInfo>;
  /**供应商可用预付款总额 */
  accountAdvanceAmount: number;
  /**剩余可用预付款总额 */
  restAdvancePayment: number;
}): FormItemConfigDTO[] => {
  const { form } = props;
  return [
    {
      key: 'discountTotalAmount',
      type: 'inputNumberWithAuth',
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
        params: {
          enable: true,
        },
      },
      formItemProps: {
        label: '付款账户',
        name: 'paymentAccount',
        rules: [
          {
            validator: async (_, value) => {
              /**付款金额 */
              const { paymentAmount } = form.getFieldsValue();
              if (Number(paymentAmount || 0) > 0 && !value) {
                return Promise.reject(new Error('请选择付款账户'));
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
              // caomu - 使用预付款金额-1.2暂时隐藏【使用预付款】字段
              // const advancePayment = form.getFieldValue('advancePayment') || 0;
              const { discountTotalAmount } = form.getFieldsValue();
              if (!isNil(value) && !isNil(discountTotalAmount)) {
                const total = retainNumberTwoDecimal(Number(value));
                if (total > discountTotalAmount) {
                  return Promise.reject(
                    new Error('付款金额不得大于本单应付金额'),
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
      type: 'inputNumberWithAuth',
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
