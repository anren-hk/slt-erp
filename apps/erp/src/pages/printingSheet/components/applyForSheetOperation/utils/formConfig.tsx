import { ApplyBillStatusType } from '@/pages/printingSheet/types';
import type { FormItemConfigDTO, NewFormInstance } from '@slt/base-ui';
import { callNumberRegexp, mobileRegexp } from '@slt/base-utils';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import {
  basicSupplierMerchantSelectInput,
  iacUserSelectInputMore,
  publisherMerchantSelect,
  type DepartmentListAllDTO,
  type PrintingBillCreateRequest,
  type PrintingBillVO,
} from '@slt/services';
import {
  AMOUNT_DECIMALS,
  BillBusinessType,
  MAX_INPUT_COUNT,
  maxInputDecimal,
  MIN_AMOUNT,
  MIN_POSITIVE_INT,
  TenantQueryNamePrintingType,
  zeroNumber,
} from '@slt/utils';
import dayjs from 'dayjs';
import type { OperationTypes } from '../types';

/** 基本信息 */
export const getBaseInfoConfigs = (options: {
  departmentOptions: DepartmentListAllDTO[];
  billNoRepeatRef: React.MutableRefObject<string | null>;
  detailData?: PrintingBillVO;
  type: OperationTypes;
}): FormItemConfigDTO[] => {
  const { departmentOptions, billNoRepeatRef, detailData, type } = options;

  return [
    {
      key: 'businessType',
      type: 'select',
      fieldProps: {
        disabled: true,
        options: [
          { label: '印刷协同', value: BillBusinessType.印刷申请单 },
          { label: '印刷通知业务', value: BillBusinessType.印刷通知单 },
        ],
      },
      formItemProps: {
        label: '业务类型',
        name: 'businessType',
        rules: [{ required: true, message: '请选择业务类型' }],
      },
    },
    {
      key: 'billNo',
      type: 'input',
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
        placeholder: '请选择单据日期',
      },
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
        rules: [{ required: true, message: '请选择单据日期' }],
        initialValue: dayjs(),
      },
    },
    {
      key: 'customerId',
      type: 'supplierSelect',
      fieldProps: {
        disabled:
          (type === 2 &&
            detailData &&
            detailData?.billStatus !== ApplyBillStatusType.草稿) ||
          type === 3
            ? true
            : false,
        placeholder: '请选择印刷厂',
        allowClear: true,
        request: basicSupplierMerchantSelectInput,
        params: {
          merchantSupplierTypeList: [TenantQueryNamePrintingType.印刷厂],
          cooperationStatus: 4,
        },
      },
      formItemProps: {
        label: '印刷厂',
        name: 'customerId',
        rules: [{ required: true, message: '请选择出版商' }],
      },
    },
    {
      key: 'entrustPublishHouseId',
      type: 'apiSelect',
      fieldProps: {
        placeholder: '请选择委托出版社',
        request: publisherMerchantSelect,
        params: {
          enable: true,
        },
        fieldNames: {
          label: 'key',
          value: 'value',
        },
      },
      formItemProps: {
        label: '委托出版社',
        name: 'entrustPublishHouseId',
        rules: [{ required: true, message: '请选择委托出版社' }],
      },
    },
    {
      key: 'salesManId',
      type: 'staffSelect',
      fieldProps: {
        allowClear: true,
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
      key: 'expectDeliveryTime',
      type: 'datePicker',
      fieldProps: {
        placeholder: '请选择期望交货日期',
      },
      formItemProps: {
        label: '期望交货日期',
        name: 'expectDeliveryTime',
      },
    },
    {
      key: 'billRemark',
      type: 'input',
      fieldProps: {
        placeholder: '请输入',
        maxLength: 200,
      },
      formItemProps: {
        label: '单据备注',
        name: 'billRemark',
      },
    },
  ];
};

/** 印刷要求——基本信息 */
export const getPrintingDemandBaseConfigs = (
  hasBook: boolean,
): FormItemConfigDTO[] => {
  const baseFormItem = [
    {
      key: 'qty',
      type: 'inputNumber',
      formItemProps: {
        label: '印刷数量',
        name: 'qty',
        rules: [{ required: true, message: '请输入印刷数量' }],
      },
      fieldProps: {
        min: MIN_POSITIVE_INT,
        max: MAX_INPUT_COUNT,
        precision: zeroNumber,
        suffix: '本',
      },
    },
    {
      key: 'sheet',
      type: 'inputNumber',
      formItemProps: {
        label: '印张',
        name: 'sheet',
        rules: [{ required: true, message: '请输入印张' }],
      },
      fieldProps: {
        min: MIN_AMOUNT,
        max: maxInputDecimal,
        precision: AMOUNT_DECIMALS,
        step: MIN_AMOUNT,
      },
    },
    {
      key: 'format',
      type: 'input',
      fieldProps: {
        placeholder: '请输入开本',
        maxLength: 10,
      },
      formItemProps: {
        label: '开本',
        name: 'format',
        rules: [{ required: true, message: '请输入开本' }],
      },
    },
    {
      key: 'finishedSize',
      type: 'input',
      fieldProps: {
        placeholder: '请输入成品尺寸',
        maxLength: 20,
      },
      formItemProps: {
        label: '成品尺寸',
        name: 'finishedSize',
        rules: [{ required: true, message: '请输入成品尺寸' }],
      },
    },
    {
      key: 'flapSize',
      type: 'input',
      fieldProps: {
        placeholder: '请输入勒口尺寸',
        maxLength: 20,
      },
      formItemProps: {
        label: '勒口尺寸',
        name: 'flapSize',
        rules: [{ required: true, message: '请输入勒口尺寸' }],
      },
    },
    {
      key: 'singleBoxQty',
      type: 'inputNumber',
      fieldProps: {
        placeholder: '请输入单箱包装数量',
        min: MIN_POSITIVE_INT,
        max: MAX_INPUT_COUNT,
        precision: zeroNumber,
      },
      formItemProps: {
        label: '单箱包装数量',
        name: 'singleBoxQty',
      },
    },
    {
      key: 'offerSample',
      type: 'radio',
      fieldProps: {
        options: [
          { label: '是', value: true },
          { label: '否', value: false },
        ],
      },
      formItemProps: {
        label: '是否提供样书',
        name: 'offerSample',
      },
    },
  ];
  if (hasBook) {
    return [
      ...baseFormItem,
      {
        key: 'sampleQty',
        type: 'inputNumber',
        formItemProps: {
          label: '样书数量',
          name: 'sampleQty',
          rules: [{ required: true, message: '请输入样书数量' }],
        },
        fieldProps: {
          min: MIN_POSITIVE_INT,
          max: MAX_INPUT_COUNT,
          precision: zeroNumber,
          suffix: '本',
        },
      },
    ];
  }
  return baseFormItem;
};

/** 印刷要求——样书信息 */
export const getPrintingDemandBookConfigs = (options: {
  form: NewFormInstance<PrintingBillCreateRequest>;
  addressCascaderRef: React.RefObject<AddressCascaderRef>;
}): FormItemConfigDTO[] => {
  const { form, addressCascaderRef } = options;
  return [
    {
      key: 'receiverName',
      type: 'input',
      formItemProps: {
        label: '样书收货人',
        name: 'receiverName',
        rules: [{ required: true, message: '请输入样书收货人' }],
      },
      fieldProps: {
        placeholder: '请输入样书收货人',
      },
    },
    {
      key: 'mobile',
      type: 'input',
      formItemProps: {
        label: '手机号',
        name: 'mobile',
        rules: [
          {
            pattern: mobileRegexp,
            message: '手机号格式不正确',
          },
          {
            validator: async (_, value: number) => {
              const phone = form.getFieldValue('phone');
              if (!value && !phone) {
                return Promise.reject(new Error('请输入手机号或电话'));
              }
              return Promise.resolve();
            },
          },
        ],
      },
      fieldProps: {
        placeholder: '请输入手机号',
      },
    },
    {
      key: 'phone',
      type: 'input',
      formItemProps: {
        label: '电话',
        name: 'phone',
        rules: [
          {
            pattern: callNumberRegexp,
            message: '电话号格式不正确',
          },
          {
            validator: async (_, value: number) => {
              const mobile = form.getFieldValue('mobile');
              if (!value && !mobile) {
                return Promise.reject(new Error('请输入手机号或电话'));
              }
              return Promise.resolve();
            },
          },
        ],
      },
      fieldProps: {
        placeholder: '请输入电话',
      },
    },
    {
      key: 'sampleBookAddress',
      colProps: { span: 12 },
      formItemProps: {
        label: '样书收货地址',
        name: 'sampleBookAddress',
        rules: [
          {
            required: true,
            message: '请选择地址',
          },
        ],
      },
      renderFormItem: () => (
        <AddressCascader
          placeholder="请选择地址"
          allowClear
          ref={addressCascaderRef}
        />
      ),
    },
    {
      key: 'detailAddress',
      type: 'input',
      colProps: { span: 12 },
      fieldProps: {
        maxLength: 200,
        placeholder: '请输入详细地址',
      },
      formItemProps: {
        wrapperCol: { span: 24 },
        name: 'detailAddress',
        rules: [
          {
            required: true,
            message: '请输入详细地址',
          },
        ],
      },
    },
  ];
};
